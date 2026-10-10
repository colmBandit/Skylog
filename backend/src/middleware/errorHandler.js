const mongoose = require('mongoose');
const { isProduction } = require('../config/env');

const notFound = (req, res) => {
  res.status(404).json({ message: `Not found: ${req.method} ${req.originalUrl}` });
};

const errorHandler = (err, req, res, next) => {
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: 'Invalid id' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request is too large' });
  }

  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    message: status >= 500 && isProduction ? 'Server error' : err.message,
  });
};

module.exports = { notFound, errorHandler };
