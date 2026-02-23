const { Log } = require('../models');

/**
 * Detects event type based on endpoint path.
 */
const detectEventType = (path) => {
  if (path.includes('/auth')) return 'AUTH';
  if (path.includes('/orders')) return 'ORDER';
  if (path.includes('/forecasts')) return 'FORECAST';
  if (path.includes('/products')) return 'PRODUCT';
  if (path.includes('/sales')) return 'SALE';
  if (path.includes('/llm')) return 'LLM';
  return 'SYSTEM';
};

/**
 * Middleware: logs every request/response to the DB.
 */
const loggingMiddleware = (req, res, next) => {
  const originalSend = res.send.bind(res);

  res.send = function (body) {
    // Async log — don't block the response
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
        // Fail silently — logging errors should not break the app
      }
    });

    return originalSend(body);
  };

  next();
};

/**
 * Remove sensitive fields from logged body.
 */
const sanitizeBody = (body) => {
  const sanitized = { ...body };
  ['password', 'token', 'secret', 'key'].forEach((field) => delete sanitized[field]);
  return sanitized;
};

module.exports = loggingMiddleware;
