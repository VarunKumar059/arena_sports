function requireFields(fields) {
  return (req, res, next) => {
    const missing = fields.filter((field) => {
      const val = req.body[field];
      return val === undefined || val === null || String(val).trim() === '';
    });

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missing.join(', ')}`
      });
    }
    next();
  };
}

function validateObjectId(paramName = 'id') {
  return (req, res, next) => {
    const val = req.params[paramName];
    if (!val || typeof val !== 'string' || val.trim() === '') {
      return res.status(400).json({
        success: false,
        message: `Invalid ${paramName} parameter`
      });
    }
    next();
  };
}

module.exports = { requireFields, validateObjectId };
