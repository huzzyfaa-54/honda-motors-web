// src/context/AuthProvider.jsx
// Remembers who is logged in, for the whole app.
import { useState } from 'react';
import { AuthContext } from './authContext';

export const AuthProvider = ({ children }) => {
  // On page load, read the saved user (if any) from localStorage
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('honda-user');
    return saved ? JSON.parse(saved) : null;
  });

  // Called after a successful login
  const login = (token, userData) => {
    localStorage.setItem('honda-token', token);
    localStorage.setItem('honda-user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('honda-token');
    localStorage.removeItem('honda-user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
