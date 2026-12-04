// src/components/TestDriveModal/TestDriveModal.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../../api';
import { useAuth } from '../../context/authContext';
import './TestDriveModal.css';

const emptyForm = { fullName: '', email: '', phone: '', date: '' };
const today = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD", used as the earliest date

const TestDriveModal = ({ isOpen, onClose, vehicleId, vehicleName }) => {
  const { user } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen) return null;

  // One function for every input: uses the input's "name" to know which field to update
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await apiFetch('/api/test-drives', {
        method: 'POST',
        body: JSON.stringify({ ...form, vehicleId }),
      });
      setIsSubmitted(true);
      setForm(emptyForm);
    } catch (err) {
      setError(err.message); // show the server's message, e.g. "Please enter a valid email"
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsSubmitted(false);
    setError('');
    onClose();
  };

  return (
    <div className="td-overlay" onClick={handleClose}>
      <div className="td-content" onClick={(e) => e.stopPropagation()}>
        <button className="td-close" onClick={handleClose} aria-label="Close">&times;</button>

        {!user ? (
          // Not logged in: ask them to log in first
          <div className="td-center">
            <h3>Please log in first</h3>
            <p>You need an account to book a test drive.</p>
            <Link to="/login" className="td-submit">Log in</Link>
          </div>
        ) : isSubmitted ? (
          <div className="td-center">
            <h2 className="td-success-title">✓ Request Sent!</h2>
            <p>
              Thank you! A Honda representative will contact you shortly to confirm your test drive
              for the <strong>{vehicleName}</strong>. You can see it on your{' '}
              <Link to="/account">account page</Link>.
            </p>
            <button className="td-submit" onClick={handleClose}>Close Window</button>
          </div>
        ) : (
          <>
            <h3>Test Drive the {vehicleName}</h3>
            <p className="td-subtitle">Enter your details below and a dealer will contact you shortly.</p>

            <form className="td-form" onSubmit={handleSubmit}>
              <input name="fullName" type="text" placeholder="Full Name" value={form.fullName} onChange={handleChange} required minLength={3} />
              <input name="email" type="email" placeholder="Email Address" value={form.email} onChange={handleChange} required />
              <input name="phone" type="tel" placeholder="Mobile, e.g. 03001234567" value={form.phone} onChange={handleChange} required />
              <input name="date" type="date" value={form.date} onChange={handleChange} min={today} required />

              {error && <p className="form-error">{error}</p>}

              <button type="submit" className="td-submit" disabled={isSubmitting}>
                {isSubmitting ? 'Sending Request...' : 'Request Date'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default TestDriveModal;
