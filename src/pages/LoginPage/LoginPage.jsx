// src/pages/LoginPage/LoginPage.jsx
import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { apiFetch } from '../../api';
import { useAuth } from '../../context/authContext';
import './LoginPage.css';

const LoginPage = () => {
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // If ProtectedRoute sent us here, go back to that page after login
  const goTo = location.state?.from || '/';

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.username.trim() || !formData.password) {
      setError('Please enter your username and password.');
      return;
    }

    setLoading(true);
    try {
      const result = await apiFetch('/api/login', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      login(result.token, result.user); // save token + user in AuthProvider
      navigate(goTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <Link to="/" className="back-button">← Back to Home</Link>
      <form className="login-box" onSubmit={handleLogin} noValidate>
        <h2>Login</h2>
        <input
          className="login-input" type="text" placeholder="Username" autoComplete="username"
          value={formData.username}
          onChange={(e) => setFormData({ ...formData, username: e.target.value })}
        />
        <input
          className="login-input" type="password" placeholder="Password" autoComplete="current-password"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
        />

        {error && <p className="form-error">{error}</p>}

        <button type="submit" className="login-button" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
        <p className="login-switch">
          Don't have an account? <Link to="/signup">Sign up here</Link>
        </p>
      </form>
    </div>
  );
};

export default LoginPage;
