import * as api from './api';

export const checkServiceability = async (lat, lng) => {
  return api.get('/stores/serviceability', {
    params: { lat, lng },
  });
};

export const notifyMe = async (payload) => {
  return api.post('/stores/notify-me', payload);
};
