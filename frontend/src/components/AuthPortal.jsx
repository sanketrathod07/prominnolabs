import React, { useState } from 'react';

const AuthPortal = ({ onLoginSuccess, showToast }) => {
  const [selectedRole, setSelectedRole] = useState(null); // 'admin' or 'seller' or null
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Please enter both email and password', 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed. Please verify credentials.');
      }

      // Verify that the logged-in user matches the selected role
      if (data.user.role !== selectedRole) {
        throw new Error(`Unauthorized. This account does not possess the ${selectedRole} role.`);
      }

      showToast('Logged in successfully', 'success');
      onLoginSuccess(data.token, data.user);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setSelectedRole(null);
    setEmail('');
    setPassword('');
  };

  if (!selectedRole) {
    return (
      <div className="portal-container glass-panel">
        <h1 className="portal-title">Prominno Labs Portal</h1>
        <p className="portal-subtitle">Please select your portal access node below</p>
        
        <div className="choice-grid">
          <div className="choice-card glass-card" onClick={() => setSelectedRole('admin')}>
            <div className="choice-icon">🛡️</div>
            <h3>Administrator</h3>
            <p>Access management dashboard, create profiles, and register sellers.</p>
          </div>
          <div className="choice-card glass-card" onClick={() => setSelectedRole('seller')}>
            <div className="choice-icon">💼</div>
            <h3>Seller Access</h3>
            <p>Manage product specifications, dynamic brand items, and exports.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="form-card glass-panel">
      <div className="form-header">
        <h2>{selectedRole === 'admin' ? 'Admin Portal' : 'Seller Portal'}</h2>
        <p>Enter credentials below to access node</p>
      </div>

      <form onSubmit={handleLogin}>
        <div className="form-group">
          <label>Email Address</label>
          <input
            type="email"
            className="form-control"
            placeholder="e.g. user@domain.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            className="form-control"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
          />
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
          <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={handleBack} disabled={loading}>
            ← Back
          </button>
          <button type="submit" className="btn btn-primary" style={{ flex: 2, justifyContent: 'center' }} disabled={loading}>
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AuthPortal;
