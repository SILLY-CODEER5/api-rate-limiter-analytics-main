import React, { useState, useEffect } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import { authAPI } from './services/api';

function App() {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [view, setView] = useState('login'); // 'login' | 'register' | 'dashboard'
  const [loading, setLoading] = useState(true);

  // Check login status on page mount
  useEffect(() => {
    const checkLoginStatus = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setIsAuthenticated(false);
        setView('login');
        setLoading(false);
        return;
      }

      try {
        const response = await authAPI.getMe();
        if (response.success && response.data) {
          setUser(response.data);
          setIsAuthenticated(true);
          setView('dashboard');
        } else {
          localStorage.removeItem('token');
          setIsAuthenticated(false);
          setView('login');
        }
      } catch (error) {
        console.error('Session verification failed:', error);
        localStorage.removeItem('token');
        setIsAuthenticated(false);
        setView('login');
      } finally {
        setLoading(false);
      }
    };

    checkLoginStatus();
  }, []);

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
    setView('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setIsAuthenticated(false);
    setView('login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[#66fcf1]">
        <span className="font-mono text-sm tracking-widest animate-pulse">VERIFYING ACTIVE SESSIONS...</span>
      </div>
    );
  }

  // Render correct view based on authentication state
  if (isAuthenticated && view === 'dashboard') {
    return <Dashboard onLogout={handleLogout} />;
  }

  if (view === 'register') {
    return (
      <Register
        onAuthSuccess={handleAuthSuccess}
        onNavigateToLogin={() => setView('login')}
      />
    );
  }

  return (
    <Login
      onAuthSuccess={handleAuthSuccess}
      onNavigateToRegister={() => setView('register')}
    />
  );
}

export default App;
