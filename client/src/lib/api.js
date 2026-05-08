import axios from 'axios';

const storageKey = 'fraudalert-auth';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
});

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
};

if (typeof window !== 'undefined') {
  const savedAuthState = window.localStorage.getItem(storageKey);

  if (savedAuthState) {
    try {
      const parsedAuthState = JSON.parse(savedAuthState);
      if (parsedAuthState?.token) {
        setAuthToken(parsedAuthState.token);
      }
    } catch (error) {
      window.localStorage.removeItem(storageKey);
    }
  }
}

export default api;
