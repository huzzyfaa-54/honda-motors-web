// src/pages/SignupPage/SignupPage.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiFetch } from '../../api';
import '../LoginPage/LoginPage.css';

// The same rules as server/validate.js. The browser checks first (fast),
// the server checks again (safe, because anyone can skip the browser).
function checkSignup({ username, email, password, confirmPassword }) {
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
    return 'Username must be 3-20 characters: letters, numbers or _ only.';
  }
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) return 'Please enter a valid email address.';
  if (password.length < 6) return 'Password must be at least 6 characters.';
  if (password !== confirmPassword) return 'The two passwords do not match.';
  return null;
}

const SignupPage = () => {
  const [formData, setFormData] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');

    const problem = checkSignup(formData);
    if (problem) {
      setError(problem);
      return;
    }

    setLoading(true);
    try {
      const result = await apiFetch('/api/signup', {
        method: 'POST',
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          password: formData.password,
        }),
      });
      setSuccess(result.message);
      setTimeout(() => navigate('/login'), 2500); // give them a moment to read the message
    } catch (err) {
      setError(err.message); // e.g. "That username is already taken."
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <Link to="/" className="back-button">← Back to Home</Link>
      <form className="login-box" onSubmit={handleSignup} noValidate>
        <h2>Create Account</h2>
        <input
          className="login-input" name="username" type="text" placeholder="Username" autoComplete="username"
          value={formData.username} onChange={handleChange}
        />
        <input
          className="login-input" name="email" type="email" placeholder="Email (login codes are sent here)"
          autoComplete="email" value={formData.email} onChange={handleChange}
        />
        <input
          className="login-input" name="password" type="password" placeholder="Password (min. 6 characters)"
          autoComplete="new-password" value={formData.password} onChange={handleChange}
        />
        <input
          className="login-input" name="confirmPassword" type="password" placeholder="Confirm password"
          autoComplete="new-password" value={formData.confirmPassword} onChange={handleChange}
        />

        {error && <p className="form-error">{error}</p>}
        {success && <p className="form-success">{success}</p>}

        <button type="submit" className="login-button" disabled={loading}>
          {loading ? 'Registering...' : 'Register'}
        </button>
        <p className="login-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
};

export default SignupPage;