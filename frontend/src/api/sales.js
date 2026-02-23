import api from './axios';

export const getSales = (params) => api.get('/sales', { params });
export const recordSale = (data) => api.post('/sales', data);
export const getSalesSummary = () => api.get('/sales/summary');
