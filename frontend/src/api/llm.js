import api from './axios';

export const parseText = (text) => api.post('/llm/parse', { text }, { timeout: 30000 });
