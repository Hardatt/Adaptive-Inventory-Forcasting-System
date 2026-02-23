const { Log, User } = require('../models');
const { Op } = require('sequelize');

const getLogs = async (req, res, next) => {
  try {
    const { event_type, limit = 100, offset = 0, start, end } = req.query;
    const where = {};

    if (event_type) where.event_type = event_type;

    if (start || end) {
      where.timestamp = {};
      if (start) where.timestamp[Op.gte] = new Date(start);
      if (end) where.timestamp[Op.lte] = new Date(end);
    }

    const { count, rows } = await Log.findAndCountAll({
      where,
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'role'] }],
      order: [['timestamp', 'DESC']],
      limit: Math.min(parseInt(limit, 10), 500),
      offset: parseInt(offset, 10),
    });

    res.json({ success: true, data: { total: count, logs: rows } });
  } catch (err) {
    next(err);
  }
};

module.exports = { getLogs };
