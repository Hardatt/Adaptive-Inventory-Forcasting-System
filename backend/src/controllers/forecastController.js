const forecastService = require('../services/forecastService');

const getForecasts = async (req, res, next) => {
  try {
    const { start, end, productId } = req.query;
    const forecasts = await forecastService.getForecasts({ start, end, productId });
    res.json({ success: true, data: { forecasts } });
  } catch (err) {
    next(err);
  }
};

const getLatestForecasts = async (req, res, next) => {
  try {
    const forecasts = await forecastService.getLatestForecasts();
    res.json({ success: true, data: { forecasts } });
  } catch (err) {
    next(err);
  }
};

const triggerForecast = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const forecast = await forecastService.recalculateForecast(productId);
    res.json({ success: true, message: 'Forecast recalculated.', data: { forecast } });
  } catch (err) {
    next(err);
  }
};

module.exports = { getForecasts, getLatestForecasts, triggerForecast };
