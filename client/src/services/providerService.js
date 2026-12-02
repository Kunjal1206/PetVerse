import api from './api';

export const getProviders = async (filters = {}) => {
  const response = await api.get('/services/providers', { params: filters });
  return response.data;
};

export const getProviderById = async (id) => {
  const response = await api.get(`/services/providers/${id}`);
  return response.data;
};

export const createBooking = async (bookingData) => {
  const response = await api.post('/services/bookings', bookingData);
  return response.data;
};

export const createStripeCheckout = async (orderPayload, idempotencyKey) => {
  const response = await api.post('/bookings/checkout', orderPayload, {
    headers: idempotencyKey ? { 'X-Idempotency-Key': idempotencyKey } : {}
  });
  return response.data;
};

export const verifyStripeCheckout = async (sessionId) => {
  const response = await api.get('/bookings/verify', {
    params: { session_id: sessionId }
  });
  return response.data;
};

export const createBookingOrder = async (orderPayload, idempotencyKey) => {
  const response = await api.post('/bookings/create-order', orderPayload, {
    headers: idempotencyKey ? { 'X-Idempotency-Key': idempotencyKey } : {}
  });
  return response.data;
};

export const verifyBookingPayment = async (verificationPayload) => {
  const response = await api.post('/bookings/verify-payment', verificationPayload);
  return response.data;
};

export const getMyBookings = async () => {
  const response = await api.get('/bookings');
  return response.data;
};

export const getBookings = async () => {
  const response = await api.get('/services/bookings');
  return response.data;
};

export const submitReview = async (providerId, rating, comment) => {
  const response = await api.post(`/services/reviews/${providerId}`, { rating, comment });
  return response.data;
};
