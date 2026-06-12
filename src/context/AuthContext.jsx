import { createContext, useContext, useState, useEffect } from 'react';
import { USERS } from '../data/mockData';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('se_session');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Re-validate against current user list (in case account was disabled)
        const users = getUsers();
        const found = users.find(u => u.id === parsed.id && u.active);
        if (found) setUser(found);
      } catch {
        // ignore
      }
    }
    setLoading(false);
  }, []);

  const getUsers = () => {
    const stored = localStorage.getItem('se_users');
    if (stored) return JSON.parse(stored);
    localStorage.setItem('se_users', JSON.stringify(USERS));
    return USERS;
  };

  const login = (username, password) => {
    const users = getUsers();
    const found = users.find(
      u => u.username === username && u.password === password && u.active
    );
    if (found) {
      setUser(found);
      localStorage.setItem('se_session', JSON.stringify(found));
      return { success: true };
    }
    return { success: false, error: 'Invalid username or password' };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('se_session');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, getUsers }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
