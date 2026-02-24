const formatDate = (date = new Date()) => {
  return date instanceof Date
    ? date.toISOString().split('T')[0]
    : new Date(date).toISOString().split('T')[0];
};

const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const paginate = (limit = 20, page = 1) => ({
  limit: Math.min(parseInt(limit, 10), 200),
  offset: (Math.max(parseInt(page, 10), 1) - 1) * parseInt(limit, 10),
});

const apiResponse = (success, message, data = null, statusCode = 200) => ({
  success,
  message,
  ...(data ? { data } : {}),
  statusCode,
});

module.exports = { formatDate, addDays, paginate, apiResponse };
