import api from './api';

export const submitAiMatch = async (preferences) => {
  const response = await api.post('/ai/match', preferences);
  return response.data;
};

export const queryAiAssistant = async (message, history = [], context = {}) => {
  const response = await api.post('/ai/chat', {
    message,
    history: history.slice(-10),
    context
  });
  return response.data; // returns { text, actions?, source? }
};
