// src/pages/DealershipsPage/DealershipsPage.jsx
import { useEffect, useState } from 'react';
import { apiFetch } from '../../api';
import './DealershipsPage.css';

const DealershipsPage = () => {
  const [cities, setCities] = useState([]);
  const [city, setCity] = useState('');           // '' means "all cities"
  const [result, setResult] = useState({ city: null, dealers: [] }); // which city we loaded + its dealers
  const [selected, setSelected] = useState(null); // the dealer shown on the map
  const [error, setError] = useState('');

  // 1. Load the list of cities once, for the dropdown
  useEffect(() => {
    apiFetch('/api/dealerships/cities')
      .then(setCities)
      .catch((err) => setError(err.message));
  }, []);

  // 2. Load dealers every time the chosen city changes
  useEffect(() => {
    const path = city ? `/api/dealerships?city=${encodeURIComponent(city)}` : '/api/dealerships';
    apiFetch(path)
      .then((data) => {
        setResult({ city, dealers: data });
        setSelected(data[0] || null); // show the first one on the map
      })
      .catch((err) => setError(err.message));
  }, [city]);

  const loading = result.city !== city && !error; // still waiting for this city's list
  const dealers = result.dealers;

  // Google Maps can show any address in an <iframe> without an API key
  const mapUrl = selected
    ? `https://maps.google.com/maps?q=${encodeURIComponent(`${selected.name}, ${selected.address}`)}&z=14&output=embed`
    : null;

  return (
    <div className="dealers-page">
      <div className="dealers-header">
        <h1>Find a Dealership Near You</h1>
        <label className="city-filter">
          City:
          <select value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">All cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>

      {error && <p className="form-error">{error}</p>}

      <div className="dealers-layout">
        <ul className="dealers-list">
          {loading && <li className="status-text">Loading...</li>}
          {dealers.map((d) => (
            <li
              key={d.id}
              className={`dealer-card ${selected?.id === d.id ? 'selected' : ''}`}
              onClick={() => setSelected(d)}
            >
              <h3>{d.name}</h3>
              <p>{d.address}</p>
              <p>📞 <a href={`tel:${d.phone}`}>{d.phone}</a></p>
              <p className="dealer-hours">🕒 {d.hours}</p>
            </li>
          ))}
        </ul>

        <div className="dealers-map">
          {mapUrl && (
            <iframe
              title={`Map of ${selected.name}`}
              src={mapUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          )}
        </div>
      </div>
    </div>
  );
};

export default DealershipsPage;
