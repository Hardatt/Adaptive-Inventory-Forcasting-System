import api from './axios';

export const getForecasts = (params) => api.get('/forecasts', { params });
export const getLatestForecasts = () => api.get('/forecasts/latest');
export const triggerForecast = (productId) => api.post(`/forecasts/trigger/${productId}`);
