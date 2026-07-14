import React, { useState, useEffect, useCallback } from 'react';
import AuthPortal from './components/AuthPortal';
import AdminDashboard from './components/AdminDashboard';
import SellerDashboard from './components/SellerDashboard';
import Toast from './components/Toast';
import './App.css';

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('auth_token'));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user_profile');
    return saved ? JSON.parse(saved) : null;
  });

  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  const handleLoginSuccess = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('auth_token', newToken);
    localStorage.setItem('user_profile', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_profile');
    showToast('Signed out of system node', 'success');
  };

  return (
    <div className="app-container">
      {/* Premium Header/Navbar */}
      <header className="navbar">
        <div className="brand-logo" onClick={() => window.location.reload()}>
          ✨ PROMINNO LABS
        </div>
        {user && (
          <div className="navbar-actions">
            <div className="user-tag">
              Joined as: <strong>{user.name}</strong> ({user.role === 'admin' ? 'Administrator' : 'Seller'})
            </div>
            <button className="btn btn-secondary" onClick={handleLogout}>
              Sign Out
            </button>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="auth-wrapper">
        {!token ? (
          <AuthPortal onLoginSuccess={handleLoginSuccess} showToast={showToast} />
        ) : user.role === 'admin' ? (
          <AdminDashboard token={token} onLogout={handleLogout} showToast={showToast} />
        ) : (
          <SellerDashboard token={token} onLogout={handleLogout} showToast={showToast} />
        )}
      </main>

      {/* Toast Alert Banner */}
      {toast && (
        <div className="toast-container">
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        </div>
      )}
    </div>
  );
}

export default App;
