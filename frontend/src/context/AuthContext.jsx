import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../utils/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ascend_token');
    const saved = localStorage.getItem('ascend_user');
    if (token && saved) {
      try { setUser(JSON.parse(saved)); } catch(e) {}
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });
    localStorage.setItem('ascend_token', res.data.token);
    localStorage.setItem('ascend_user',  JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data;
  };

  const register = async (name, email, password) => {
    const res = await authAPI.register({ name, email, password });
    localStorage.setItem('ascend_token', res.data.token);
    localStorage.setItem('ascend_user',  JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('ascend_token');
    localStorage.removeItem('ascend_user');
    setUser(null);
  };

  const updateUser = (u) => {
    setUser(u);
    localStorage.setItem('ascend_user', JSON.stringify(u));
  };

  const addXP = async (xp, coins = 0, sessions = 0, studyMins = 0) => {
    try {
      const res = await authAPI.updateXP({ xp, coins, sessions, studyMins });
      updateUser(res.data.user);
      return res.data.user;
    } catch(e) {
      const updated = { ...user, xp: (user?.xp||0)+xp, coins: (user?.coins||0)+coins };
      updateUser(updated);
      return updated;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser, addXP }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
