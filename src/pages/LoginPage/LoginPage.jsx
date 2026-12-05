// src/pages/LoginPage/LoginPage.jsx
// Login has 2 steps:
//   1. username + password  -> the server emails a 6-digit code
//   2. type the code        -> the server gives the login token
import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { apiFetch } from '../../api';
import { useAuth } from '../../context/authContext';
import './LoginPage.css';

const LoginPage = () => {
  const [step, setStep] = useState('password'); // 'password' or 'code'
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [code, setCode] = useState('');
  const [pending, setPending] = useState(null); // { username, email } after step 1
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // If ProtectedRoute sent us here, go back to that page after login
  const goTo = location.state?.from || '/';

  // Step 1 (also used by "Send a new code")
  const requestCode = async () => {
    const result = await apiFetch('/api/login', {
      method: 'POST',
      body: JSON.stringify(formData),
    });
    setPending({ username: result.username, email: result.email });
    setStep('code');
    setInfo(`We sent a 6-digit code to ${result.email}. It expires in 10 minutes.`);
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!formData.username.trim() || !formData.password) {
      setError('Please enter your username and password.');
      return;
    }
    setLoading(true);
    try {
      await requestCode();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Step 2
  const handleCodeSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(code)) {
      setError('Please enter the 6-digit code from your email.');
      return;
    }
    setLoading(true);
    try {
      const result = await apiFetch('/api/login/verify', {
        method: 'POST',
        body: JSON.stringify({ username: pending.username, code }),
      });
      login(result.token, result.user); // save token + user in AuthProvider
      navigate(goTo, { replace: true });
    } catch (err) {
      setError(err.message); // e.g. "Wrong code. 4 tries left."
      setCode('');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setInfo('');
    setLoading(true);
    try {
      await requestCode();
      setCode('');
    } catch (err) {
      setError(err.message); // e.g. "Please wait a minute..."
    } finally {
      setLoading(false);
    }
  };

  const backToPassword = () => {
    setStep('password');
    setCode('');
    setError('');
    setInfo('');
  };

  return (
    <div className="login-container">
      <Link to="/" className="back-button">← Back to Home</Link>

      {step === 'password' ? (
        <form className="login-box" onSubmit={handlePasswordSubmit} noValidate>
          <h2>Login</h2>
          <input
            className="login-input" type="text" placeholder="Username or email" autoComplete="username"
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
            {loading ? 'Sending code...' : 'Continue'}
          </button>
          <p className="login-switch">
            Don't have an account? <Link to="/signup">Sign up here</Link>
          </p>
        </form>
      ) : (
        <form className="login-box" onSubmit={handleCodeSubmit} noValidate>
          <h2>Check your email</h2>
          {info && <p className="form-info">{info}</p>}

          <input
            className="login-input otp-input"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="000000"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} // digits only
            autoFocus
          />

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="login-button" disabled={loading || code.length !== 6}>
            {loading ? 'Checking...' : 'Verify and log in'}
          </button>

          <div className="otp-actions">
            <button type="button" className="link-button" onClick={handleResend} disabled={loading}>
              Send a new code
            </button>
            <button type="button" className="link-button" onClick={backToPassword} disabled={loading}>
              Use a different account
            </button>
          </div>
          <p className="login-switch">Can't find it? Check your Spam folder.</p>
        </form>
      )}
    </div>
  );
};

export default LoginPage;