import api from './axios';

export const getOrders = (params) => api.get('/orders', { params });
export const autoCreateOrders = () => api.post('/orders/auto');
export const receiveOrder = (id) => api.put(`/orders/${id}/receive`);
export const cancelOrder = (id) => api.put(`/orders/${id}/cancel`);
