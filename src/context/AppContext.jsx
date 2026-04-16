import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  // 初始化时从 localStorage 读取用户信息
  const [user, setUser] = useState(() => {
    try {
      const adminUser = localStorage.getItem('adminUser');
      return adminUser ? JSON.parse(adminUser) : null;
    } catch { return null; }
  });
  const [isAdmin, setIsAdmin] = useState(() => !!localStorage.getItem('adminToken'));
  const [currentWeek, setCurrentWeek] = useState(getCurrentWeekNumber());

  // 当 localStorage 变化时同步状态（支持多标签页）
  useEffect(() => {
    const syncUser = () => {
      try {
        const adminUser = localStorage.getItem('adminUser');
        const adminToken = localStorage.getItem('adminToken');
        if (adminUser && adminToken) {
          setUser(JSON.parse(adminUser));
          setIsAdmin(true);
        } else {
          setUser(null);
          setIsAdmin(false);
        }
      } catch {}
    };
    window.addEventListener('storage', syncUser);
    return () => window.removeEventListener('storage', syncUser);
  }, []);

  function getCurrentWeekNumber() {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 1);
    const diff = now - start;
    const oneWeek = 604800000;
    return Math.ceil(diff / oneWeek);
  }

  const login = async (username, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: username, password })
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        setIsAdmin(data.user.isAdmin || false);
        localStorage.setItem('token', data.token);
        return { success: true, isAdmin: data.user.isAdmin };
      }
      return { success: false, message: data.message };
    } catch (err) {
      return { success: false, message: '网络错误' };
    }
  };

  const logout = () => {
    setUser(null);
    setIsAdmin(false);
    localStorage.removeItem('token');
  };

  const value = {
    user,
    setUser,
    isAdmin,
    login,
    logout,
    currentWeek,
    setCurrentWeek
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
