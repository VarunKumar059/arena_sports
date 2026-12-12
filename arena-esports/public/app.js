const state = {
  token: localStorage.getItem('arena_token') || null,
  user: null,
  tournaments: [],
  confirmCallback: null
};

const $ = (id) => document.getElementById(id);

function showLoader(show) {
  $('loaderOverlay').classList.toggle('hidden', !show);
}

function showToast(message, isError = false) {
  const toast = document.createElement('div');
  toast.className = `toast ${isError ? 'error' : ''}`;
  toast.textContent = message;
  $('toastContainer').appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

async function apiFetch(url, options = {}) {
  showLoader(true);
  try {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (state.token) {
      headers.Authorization = `Bearer ${state.token}`;
    }

    const res = await fetch(url, { ...options, headers });
    const data = await res.json();
    if (!res.ok) {
      if (res.status === 401 && !url.includes('/api/auth/login') && !url.includes('/api/auth/register')) {
        localStorage.removeItem('arena_token');
        state.token = null;
        state.user = null;
        updateNavAuth();
      }
      throw new Error(data.message || 'Request failed');
    }
    return data;
  } finally {
    showLoader(false);
  }
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function openModal(id) {
  $(id).classList.remove('hidden');
}

function closeModal(id) {
  $(id).classList.add('hidden');
}

function openConfirm(title, message, onConfirm) {
  $('confirmTitle').textContent = title;
  $('confirmMessage').textContent = message;
  state.confirmCallback = onConfirm;
  openModal('confirmModal');
}

function updateNavAuth() {
  const isLoggedIn = Boolean(state.user);
  const isAdmin = state.user?.role === 'admin';

  $('navPlayerDash').classList.toggle('hidden', !isLoggedIn);
  $('navAdminDash').classList.toggle('hidden', !isAdmin);

  if (isLoggedIn) {
    $('navActions').innerHTML = `
      <span class="muted">${escapeHtml(state.user.username)}</span>
      <button class="btn btn-outline btn-sm" id="btnNavLogout">Logout</button>
    `;
    $('btnNavLogout').addEventListener('click', handleLogout);
  } else {
    $('navActions').innerHTML = `
      <button class="btn btn-outline btn-sm" id="btnOpenLogin">Login</button>
      <button class="btn btn-primary btn-sm" id="btnOpenRegister">Register</button>
    `;
    $('btnOpenLogin').addEventListener('click', () => openAuthModal('login'));
    $('btnOpenRegister').addEventListener('click', () => openAuthModal('register'));
  }
}

function switchView(viewName) {
  if (viewName === 'dashboard' && !state.user) {
    showToast('Please login to access your dashboard', true);
    openAuthModal('login');
    return;
  }
  if (viewName === 'admin' && state.user?.role !== 'admin') {
    showToast('Admin access required', true);
    return;
  }

  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  $(`view-${viewName}`).classList.add('active');

  document.querySelectorAll('.nav-link').forEach((link) => {
    link.classList.toggle('active', link.dataset.view === viewName);
  });

  $('navLinks').classList.remove('open');

  if (viewName === 'home') loadHomeData();
  if (viewName === 'tournaments') loadTournaments();
  if (viewName === 'leaderboard') loadLeaderboard();
  if (viewName === 'dashboard') loadPlayerDashboard();
  if (viewName === 'admin') loadAdminDashboard();
}

function renderTournamentCard(t) {
  const statusClass = `badge-${t.status.toLowerCase()}`;
  const isFull = t.currentPlayers >= t.maxPlayers;
  const canJoin = t.status !== 'Completed' && !isFull && !t.isRegistered;

  let joinBtnHtml = '';
  if (t.isRegistered) {
    joinBtnHtml = `<button class="btn btn-outline btn-sm" disabled>Registered</button>`;
  } else if (t.status === 'Completed') {
    joinBtnHtml = `<button class="btn btn-outline btn-sm" disabled>Completed</button>`;
  } else if (isFull) {
    joinBtnHtml = `<button class="btn btn-outline btn-sm" disabled>Full</button>`;
  } else if (canJoin) {
    joinBtnHtml = `<button class="btn btn-primary btn-sm" data-join="${t._id}">Join</button>`;
  }

  return `
    <article class="tournament-card">
      <img src="${escapeHtml(t.bannerUrl)}" alt="${escapeHtml(t.name)}" class="card-banner" />
      <div class="card-body">
        <div class="card-top">
          <span class="card-game">${escapeHtml(t.game)}</span>
          <span class="badge ${statusClass}">${escapeHtml(t.status)}</span>
        </div>
        <h3>${escapeHtml(t.name)}</h3>
        <p class="muted">${escapeHtml(t.description.slice(0, 95))}${t.description.length > 95 ? '...' : ''}</p>
        <div class="card-meta">
          <span>Prize: <strong>${escapeHtml(t.prizePool)}</strong></span>
          <span>Players: <strong>${t.currentPlayers}/${t.maxPlayers}</strong></span>
          <span>Start: ${formatDate(t.startDate)}</span>
          <span>${escapeHtml(t.entryInfo || 'Free Entry')}</span>
        </div>
        <div class="card-actions">
          <button class="btn btn-outline btn-sm" data-details="${t._id}">Details</button>
          ${joinBtnHtml}
        </div>
      </div>
    </article>
  `;
}

function bindTournamentCardActions(container) {
  container.querySelectorAll('[data-details]').forEach((btn) => {
    btn.addEventListener('click', () => openTournamentDetails(btn.dataset.details));
  });
  container.querySelectorAll('[data-join]').forEach((btn) => {
    btn.addEventListener('click', () => handleJoinTournament(btn.dataset.join));
  });
}

async function loadHomeData() {
  try {
    const data = await apiFetch('/api/tournaments');
    state.tournaments = data.tournaments;
    $('statTotalTournaments').textContent = data.stats.totalTournaments;
    $('statTotalPlayers').textContent = data.stats.totalPlayers;

    const featured = data.tournaments.slice(0, 3);
    const grid = $('featuredTournamentsGrid');
    grid.innerHTML = featured.length
      ? featured.map(renderTournamentCard).join('')
      : '<div class="empty-state">No tournaments available yet.</div>';
    bindTournamentCardActions(grid);
  } catch (err) {
    showToast(err.message, true);
  }
}

async function loadTournaments() {
  try {
    const params = new URLSearchParams({
      search: $('tournamentSearch').value.trim(),
      game: $('filterGame').value,
      status: $('filterStatus').value
    });
    const data = await apiFetch(`/api/tournaments?${params.toString()}`);
    state.tournaments = data.tournaments;

    const grid = $('allTournamentsGrid');
    grid.innerHTML = data.tournaments.length
      ? data.tournaments.map(renderTournamentCard).join('')
      : '<div class="empty-state">No tournaments match your filters.</div>';
    bindTournamentCardActions(grid);
  } catch (err) {
    showToast(err.message, true);
  }
}

async function openTournamentDetails(id) {
  try {
    const data = await apiFetch(`/api/tournaments/${id}`);
    const t = data.tournament;
    const participantsHtml = data.participants.length
      ? data.participants.map((p) => `<span class="badge badge-neon">${escapeHtml(p.username)}</span>`).join(' ')
      : '<span class="muted">No players registered yet.</span>';

    let actionBtn = '';
    if (t.isRegistered && t.status !== 'Completed') {
      actionBtn = `<button class="btn btn-danger" id="modalLeaveBtn">Leave Tournament</button>`;
    } else if (!t.isRegistered && t.status !== 'Completed' && t.currentPlayers < t.maxPlayers) {
      actionBtn = `<button class="btn btn-primary" id="modalJoinBtn">Join Tournament</button>`;
    }

    $('tournamentModalContent').innerHTML = `
      <button class="modal-close" data-close-modal="tournamentModal">&times;</button>
      <img src="${escapeHtml(t.bannerUrl)}" alt="${escapeHtml(t.name)}" class="card-banner" style="border-radius:8px;margin-bottom:1rem;" />
      <div class="card-top">
        <span class="card-game">${escapeHtml(t.game)}</span>
        <span class="badge badge-${t.status.toLowerCase()}">${escapeHtml(t.status)}</span>
      </div>
      <h2 class="mt-1">${escapeHtml(t.name)}</h2>
      <p class="muted mt-1">${escapeHtml(t.description)}</p>
      <div class="card-meta mt-2">
        <span>Prize Pool: <strong>${escapeHtml(t.prizePool)}</strong></span>
        <span>Slots: <strong>${t.currentPlayers}/${t.maxPlayers}</strong></span>
        <span>Start: ${formatDate(t.startDate)}</span>
        <span>Entry: ${escapeHtml(t.entryInfo)}</span>
      </div>
      <div class="mt-2">
        <h4>Registered Players</h4>
        <div class="mt-1" style="display:flex;flex-wrap:wrap;gap:0.4rem;">${participantsHtml}</div>
      </div>
      <div class="mt-2">${actionBtn}</div>
    `;

    $('tournamentModalContent')
      .querySelector('[data-close-modal="tournamentModal"]')
      .addEventListener('click', () => closeModal('tournamentModal'));

    const joinBtn = $('modalJoinBtn');
    if (joinBtn) {
      joinBtn.addEventListener('click', async () => {
        await handleJoinTournament(t._id);
        closeModal('tournamentModal');
      });
    }

    const leaveBtn = $('modalLeaveBtn');
    if (leaveBtn) {
      leaveBtn.addEventListener('click', () => {
        openConfirm('Leave Tournament', `Withdraw from ${t.name}?`, async () => {
          await apiFetch(`/api/tournaments/${t._id}/leave`, { method: 'DELETE' });
          showToast(`Withdrawn from ${t.name}`);
          closeModal('tournamentModal');
          loadTournaments();
          loadHomeData();
        });
      });
    }

    openModal('tournamentModal');
  } catch (err) {
    showToast(err.message, true);
  }
}

async function handleJoinTournament(id) {
  if (!state.user) {
    showToast('Please login to join a tournament', true);
    openAuthModal('login');
    return;
  }
  openConfirm('Join Tournament', 'Confirm your registration for this tournament?', async () => {
    try {
      const data = await apiFetch(`/api/tournaments/${id}/join`, { method: 'POST' });
      showToast(data.message);
      loadHomeData();
      loadTournaments();
    } catch (err) {
      showToast(err.message, true);
    }
  });
}

async function loadLeaderboard() {
  try {
    const data = await apiFetch('/api/leaderboard');
    const body = $('leaderboardBody');
    if (!data.leaderboard.length) {
      body.innerHTML = '<tr><td colspan="7" class="muted">No ranked players yet.</td></tr>';
      return;
    }
    const crownColors = { 1: '#ffd700', 2: '#c0c0c0', 3: '#cd7f32' };
    body.innerHTML = data.leaderboard
      .map((p) => {
        const rankDisplay = crownColors[p.rank]
          ? `<span style="color:${crownColors[p.rank]};font-size:1.15rem;" title="Rank #${p.rank}">&#9813;</span> <strong>#${p.rank}</strong>`
          : `<strong>#${p.rank}</strong>`;
        return `
      <tr>
        <td>${rankDisplay}</td>
        <td>${escapeHtml(p.username)}</td>
        <td>${p.matches}</td>
        <td>${p.wins}</td>
        <td>${p.losses}</td>
        <td><strong class="accent">${p.points}</strong></td>
        <td>${p.winPercentage}%</td>
      </tr>
    `;
      })
      .join('');
  } catch (err) {
    showToast(err.message, true);
  }
}

async function loadPlayerDashboard() {
  try {
    const data = await apiFetch('/api/auth/profile');
    state.user = data.user;
    $('playerWelcome').textContent = `Welcome back, ${data.user.username}`;
    $('playerProfileInfo').innerHTML = `
      <p><strong>Username:</strong> ${escapeHtml(data.user.username)}</p>
      <p><strong>Email:</strong> ${escapeHtml(data.user.email)}</p>
      <p><strong>Role:</strong> ${escapeHtml(data.user.role)}</p>
    `;

    const s = data.user.stats;
    $('playerStatsGrid').innerHTML = `
      <div class="stat-box"><span class="stat-value">${s.matches}</span><span class="stat-label">Matches</span></div>
      <div class="stat-box"><span class="stat-value">${s.wins}</span><span class="stat-label">Wins</span></div>
      <div class="stat-box"><span class="stat-value">${s.points}</span><span class="stat-label">Points</span></div>
      <div class="stat-box"><span class="stat-value">${s.winPercentage}%</span><span class="stat-label">Win Rate</span></div>
    `;

    const tGrid = $('playerTournamentsGrid');
    tGrid.innerHTML = data.joinedTournaments.length
      ? data.joinedTournaments.map((j) => renderTournamentCard({ ...j.tournament, isRegistered: true })).join('')
      : '<div class="empty-state">You have not joined any tournaments yet.</div>';
    bindTournamentCardActions(tGrid);

    const mBody = $('playerMatchesBody');
    mBody.innerHTML = data.matches.length
      ? data.matches
          .map(
            (m) => `
        <tr>
          <td>${escapeHtml(m.tournament?.name || 'N/A')}</td>
          <td>${escapeHtml(m.round)}</td>
          <td>${escapeHtml(m.player1?.username)} vs ${escapeHtml(m.player2?.username)}</td>
          <td>${escapeHtml(m.score)}</td>
          <td><strong class="accent">${escapeHtml(m.winner?.username)}</strong></td>
        </tr>
      `
          )
          .join('')
      : '<tr><td colspan="5" class="muted">No match history recorded yet.</td></tr>';
  } catch (err) {
    showToast(err.message, true);
  }
}

async function loadAdminDashboard() {
  try {
    const [overview, tournamentsData] = await Promise.all([
      apiFetch('/api/admin/overview'),
      apiFetch('/api/tournaments')
    ]);

    const s = overview.stats;
    $('adminStatsGrid').innerHTML = `
      <div class="stat-box"><span class="stat-value">${s.totalUsers}</span><span class="stat-label">Users</span></div>
      <div class="stat-box"><span class="stat-value">${s.totalTournaments}</span><span class="stat-label">Tournaments</span></div>
      <div class="stat-box"><span class="stat-value">${s.totalRegistrations}</span><span class="stat-label">Registrations</span></div>
      <div class="stat-box"><span class="stat-value">${s.totalMatches}</span><span class="stat-label">Matches</span></div>
    `;

    // Populate match form dropdowns
    $('mTournament').innerHTML = tournamentsData.tournaments
      .map((t) => `<option value="${t._id}">${escapeHtml(t.name)}</option>`)
      .join('');

    const playerOptions = overview.users
      .map((u) => `<option value="${u.id}">${escapeHtml(u.username)}</option>`)
      .join('');
    $('mPlayer1').innerHTML = playerOptions;
    $('mPlayer2').innerHTML = playerOptions;
    $('mWinner').innerHTML = playerOptions;

    // Tournaments table
    $('adminTournamentsBody').innerHTML = tournamentsData.tournaments
      .map(
        (t) => `
      <tr>
        <td>${escapeHtml(t.name)}</td>
        <td>${escapeHtml(t.game)}</td>
        <td>${escapeHtml(t.status)}</td>
        <td>${t.currentPlayers}/${t.maxPlayers}</td>
        <td>${escapeHtml(t.prizePool)}</td>
        <td>
          <button class="btn btn-outline btn-sm" data-edit-t="${t._id}">Edit</button>
          <button class="btn btn-danger btn-sm" data-del-t="${t._id}">Delete</button>
        </td>
      </tr>
    `
      )
      .join('');

    $('adminTournamentsBody').querySelectorAll('[data-edit-t]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = tournamentsData.tournaments.find((item) => item._id === btn.dataset.editT);
        if (!t) return;
        $('editTournamentId').value = t._id;
        $('adminFormTitle').textContent = 'Edit Tournament';
        $('tName').value = t.name;
        $('tGame').value = t.game;
        $('tBanner').value = t.bannerUrl || '';
        $('tDescription').value = t.description;
        $('tEntry').value = t.entryInfo || '';
        $('tPrize').value = t.prizePool;
        $('tStartDate').value = new Date(t.startDate).toISOString().slice(0, 16);
        $('tMaxPlayers').value = t.maxPlayers;
        $('tStatus').value = t.status;
        $('btnCancelEdit').classList.remove('hidden');
      });
    });

    $('adminTournamentsBody').querySelectorAll('[data-del-t]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openConfirm('Delete Tournament', 'This will permanently delete the tournament.', async () => {
          await apiFetch(`/api/tournaments/${btn.dataset.delT}`, { method: 'DELETE' });
          showToast('Tournament deleted');
          loadAdminDashboard();
        });
      });
    });

    // Users table
    $('adminUsersBody').innerHTML = overview.users
      .map(
        (u) => `
      <tr>
        <td>${escapeHtml(u.username)}</td>
        <td>${escapeHtml(u.email)}</td>
        <td>${escapeHtml(u.role)}</td>
        <td>${u.stats.points}</td>
        <td>
          <button class="btn btn-outline btn-sm" data-toggle-role="${u.id}" data-role="${u.role}">
            Make ${u.role === 'admin' ? 'Player' : 'Admin'}
          </button>
        </td>
      </tr>
    `
      )
      .join('');

    $('adminUsersBody').querySelectorAll('[data-toggle-role]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const nextRole = btn.dataset.role === 'admin' ? 'player' : 'admin';
        try {
          const res = await apiFetch(`/api/admin/users/${btn.dataset.toggleRole}/role`, {
            method: 'PATCH',
            body: JSON.stringify({ role: nextRole })
          });
          showToast(res.message);
          loadAdminDashboard();
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });
  } catch (err) {
    showToast(err.message, true);
  }
}

function openAuthModal(tab = 'login') {
  document.querySelectorAll('.auth-tab').forEach((t) => {
    t.classList.toggle('active', t.dataset.authTab === tab);
  });
  $('loginForm').classList.toggle('hidden', tab !== 'login');
  $('registerForm').classList.toggle('hidden', tab !== 'register');
  openModal('authModal');
}

async function handleLogout() {
  try {
    if (state.token) {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    }
  } catch {
    // Ignore logout API errors
  }
  localStorage.removeItem('arena_token');
  state.token = null;
  state.user = null;
  updateNavAuth();
  switchView('home');
  showToast('Logged out successfully');
}

function resetAdminTournamentForm() {
  $('adminTournamentForm').reset();
  $('editTournamentId').value = '';
  $('adminFormTitle').textContent = 'Create Tournament';
  $('btnCancelEdit').classList.add('hidden');
}

async function init() {
  // Navigation
  document.querySelectorAll('[data-view]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      switchView(el.dataset.view);
    });
  });

  document.querySelectorAll('[data-view-jump]').forEach((el) => {
    el.addEventListener('click', () => switchView(el.dataset.viewJump));
  });

  $('btnExploreTournaments').addEventListener('click', () => switchView('tournaments'));
  $('btnHeroLeaderboard').addEventListener('click', () => switchView('leaderboard'));
  $('btnDashLogout').addEventListener('click', handleLogout);
  $('navToggle').addEventListener('click', () => $('navLinks').classList.toggle('open'));

  // Modal close handlers
  document.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', () => closeModal(el.dataset.closeModal));
  });

  // Confirm modal
  $('btnConfirmCancel').addEventListener('click', () => closeModal('confirmModal'));
  $('btnConfirmOk').addEventListener('click', async () => {
    closeModal('confirmModal');
    if (state.confirmCallback) {
      await state.confirmCallback();
      state.confirmCallback = null;
    }
  });

  // Auth tabs
  document.querySelectorAll('.auth-tab').forEach((tab) => {
    tab.addEventListener('click', () => openAuthModal(tab.dataset.authTab));
  });

  // Login form
  $('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: $('loginEmail').value,
          password: $('loginPassword').value
        })
      });
      state.token = data.token;
      state.user = data.user;
      localStorage.setItem('arena_token', data.token);
      updateNavAuth();
      closeModal('authModal');
      showToast(`Welcome back, ${data.user.username}!`);
      loadHomeData();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  // Register form
  $('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const data = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          username: $('regUsername').value,
          email: $('regEmail').value,
          password: $('regPassword').value
        })
      });
      state.token = data.token;
      state.user = data.user;
      localStorage.setItem('arena_token', data.token);
      updateNavAuth();
      closeModal('authModal');
      showToast('Account created successfully!');
      loadHomeData();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  // Filters
  $('tournamentSearch').addEventListener('input', loadTournaments);
  $('filterGame').addEventListener('change', loadTournaments);
  $('filterStatus').addEventListener('change', loadTournaments);

  // Admin tournament form
  $('adminTournamentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = $('editTournamentId').value;
    const payload = {
      name: $('tName').value,
      game: $('tGame').value,
      bannerUrl: $('tBanner').value,
      description: $('tDescription').value,
      entryInfo: $('tEntry').value,
      prizePool: $('tPrize').value,
      startDate: $('tStartDate').value,
      maxPlayers: Number($('tMaxPlayers').value),
      status: $('tStatus').value
    };

    try {
      if (id) {
        await apiFetch(`/api/tournaments/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
        showToast('Tournament updated');
      } else {
        await apiFetch('/api/tournaments', { method: 'POST', body: JSON.stringify(payload) });
        showToast('Tournament created');
      }
      resetAdminTournamentForm();
      loadAdminDashboard();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $('btnCancelEdit').addEventListener('click', resetAdminTournamentForm);

  // Admin match result form
  $('adminMatchForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/api/matches', {
        method: 'POST',
        body: JSON.stringify({
          tournamentId: $('mTournament').value,
          player1Id: $('mPlayer1').value,
          player2Id: $('mPlayer2').value,
          winnerId: $('mWinner').value,
          score: $('mScore').value,
          round: $('mRound').value
        })
      });
      showToast(res.message);
      $('adminMatchForm').reset();
      loadAdminDashboard();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  // Feedback form
  const fbForm = $('feedbackForm');
  if (fbForm) {
    fbForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('Thank you for your feedback! Our team will review it.');
      fbForm.reset();
    });
  }

  // Restore session if token exists
  if (state.token) {
    try {
      const data = await apiFetch('/api/auth/profile');
      state.user = data.user;
    } catch {
      localStorage.removeItem('arena_token');
      state.token = null;
    }
  }

  updateNavAuth();
  loadHomeData();
}

document.addEventListener('DOMContentLoaded', init);
