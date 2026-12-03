function errorHandler(err, req, res, next) {
  if (process.env.NODE_ENV !== 'test') {
    console.error(err);
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }

  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'Duplicate entry: resource already exists' });
  }

  const message = err.message || 'Internal server error';
  const status = message.toLowerCase().includes('not found') ? 404 : (err.statusCode || 400);
  return res.status(status).json({ error: message });
}

module.exports = errorHandler;
