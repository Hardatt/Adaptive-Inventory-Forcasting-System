const { Log } = require('../models');

const detectEventType = (path) => {
  if (path.includes('/auth')) return 'AUTH';
  if (path.includes('/orders')) return 'ORDER';
  if (path.includes('/forecasts')) return 'FORECAST';
  if (path.includes('/products')) return 'PRODUCT';
  if (path.includes('/sales')) return 'SALE';
  if (path.includes('/llm')) return 'LLM';
  return 'SYSTEM';
};

const loggingMiddleware = (req, res, next) => {
  const originalSend = res.send.bind(res);

  res.send = function (body) {
    setImmediate(async () => {
      try {
        await Log.create({
          user_id: req.user?.id || null,
          event_type: detectEventType(req.path),
          endpoint: `${req.method} ${req.originalUrl}`,
          method: req.method,
          status_code: res.statusCode,
          details: JSON.stringify({
            body: req.body && Object.keys(req.body).length > 0
              ? sanitizeBody(req.body)
              : undefined,
            query: req.query && Object.keys(req.query).length > 0 ? req.query : undefined,
          }),
          correlation_id: req.correlationId,
        });
      } catch {
      }
    });

    return originalSend(body);
  };

  next();
};

const sanitizeBody = (body) => {
  const sanitized = { ...body };
  ['password', 'token', 'secret', 'key'].forEach((field) => delete sanitized[field]);
  return sanitized;
};

module.exports = loggingMiddleware;
