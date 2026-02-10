import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('gh_token'));
  const [loading, setLoading] = useState(true);

  // Token is handled by api interceptor, no need for manual config

  // Fetch user on mount if token exists
  useEffect(() => {
    async function fetchUser() {
      if (token) {
        try {
          const response = await api.get('/api/user');
          setUser(response.data);
        } catch (error) {
          console.error('Failed to fetch user:', error);
          logout();
        }
      }
      setLoading(false);
    }
    fetchUser();
  }, [token]);

  const login = async (email, password) => {
    const response = await api.post('/api/login', { email, password });
    const { token: newToken, user: userData } = response.data;
    
    setToken(newToken);
    setUser(userData);
    localStorage.setItem('gh_token', newToken);
    
    return userData;
  };

  const signup = async (email, password, username) => {
    const response = await api.post('/api/signup', { email, password, username });
    return response.data;
  };

  const verify = async (email, code) => {
    const response = await api.post('/api/verify', { email, code });
    const { token: newToken, user: userData } = response.data;
    
    setToken(newToken);
    setUser(userData);
    localStorage.setItem('gh_token', newToken);
    
    return userData;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('gh_token');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, signup, verify, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
