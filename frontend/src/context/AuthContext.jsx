import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('mayree_user');
    const savedToken = localStorage.getItem('mayree_token');
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('mayree_token', data.token);
    localStorage.setItem('mayree_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const registerClient = async (formData) => {
    const { data } = await api.post('/auth/register', formData);
    localStorage.setItem('mayree_token', data.token);
    localStorage.setItem('mayree_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('mayree_token');
    localStorage.removeItem('mayree_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, registerClient, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);