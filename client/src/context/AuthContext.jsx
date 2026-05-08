import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import api, { setAuthToken } from '../lib/api';

const AuthContext = createContext(null);

const storageKey = 'fraudalert-auth';

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState(() => {
    const saved = localStorage.getItem(storageKey);
    return saved ? JSON.parse(saved) : { token: '', user: null };
  });

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (authState.token) {
      localStorage.setItem(storageKey, JSON.stringify(authState));
      setAuthToken(authState.token);
    } else {
      localStorage.removeItem(storageKey);
      setAuthToken('');
    }
  }, [authState]);

  const authenticate = async (mode, payload) => {
    setIsLoading(true);

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const { data } = await api.post(endpoint, payload);

      setAuthState({
        token: data.data.token,
        user: data.data.user
      });

      return data.data.user;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setAuthState({ token: '', user: null });
  };

  const value = useMemo(
    () => ({
      token: authState.token,
      user: authState.user,
      isAuthenticated: Boolean(authState.token),
      isAdmin: authState.user?.role === 'admin',
      isLoading,
      login: (payload) => authenticate('login', payload),
      register: (payload) => authenticate('register', payload),
      logout
    }),
    [authState.token, authState.user, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
