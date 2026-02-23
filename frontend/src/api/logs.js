import api from './axios';

export const getLogs = (params) => api.get('/logs', { params });
