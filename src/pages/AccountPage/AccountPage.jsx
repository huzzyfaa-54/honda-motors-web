// src/pages/AccountPage/AccountPage.jsx
// Only logged-in users can see this page (see ProtectedRoute in App.jsx).
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../../api';
import { useAuth } from '../../context/authContext';
import { formatPrice } from '../../utils/formatPrice';
import './AccountPage.css';

const AccountPage = () => {
  const { user } = useAuth();
  const [testDrives, setTestDrives] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    // Load both lists at the same time
    Promise.all([apiFetch('/api/test-drives/mine'), apiFetch('/api/quotes/mine')])
      .then(([drives, myQuotes]) => {
        setTestDrives(drives);
        setQuotes(myQuotes);
      })
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="account-page">
      <h1>Welcome, {user.username}</h1>
      {error && <p className="form-error">{error}</p>}

      <section className="account-section">
        <h2>My Test Drives</h2>
        {testDrives.length === 0 ? (
          <p className="status-text">No bookings yet. <Link to="/models">Pick a car</Link> to book one.</p>
        ) : (
          <table className="account-table">
            <thead>
              <tr><th>Car</th><th>Date</th><th>Status</th></tr>
            </thead>
            <tbody>
              {testDrives.map((td) => (
                <tr key={td.id}>
                  <td>{td.vehicle_name}</td>
                  <td>{td.preferred_date}</td>
                  <td><span className={`status-badge ${td.status}`}>{td.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="account-section">
        <h2>My Price Quotes</h2>
        {quotes.length === 0 ? (
          <p className="status-text">No quotes yet. Try <Link to="/build">Build &amp; Price</Link>.</p>
        ) : (
          <table className="account-table">
            <thead>
              <tr><th>Car</th><th>Color</th><th>Total</th></tr>
            </thead>
            <tbody>
              {quotes.map((q) => (
                <tr key={q.id}>
                  <td>{q.vehicle_name}</td>
                  <td>{q.color_name}</td>
                  <td>{formatPrice(q.total_price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
};

export default AccountPage;
