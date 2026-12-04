// src/pages/Configurator/Configurator.jsx
import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useVehicles } from '../../hooks/useVehicles';
import { useAuth } from '../../context/authContext';
import { apiFetch } from '../../api';
import { formatPrice } from '../../utils/formatPrice';
import './Configurator.css';

// Extra cost of each paint in PKR. Keep in sync with server/routes/quotes.js
const paintColors = [
  { id: 'white', name: 'Platinum White Pearl', hex: '#f9f9f9', premium: 0 },
  { id: 'black', name: 'Crystal Black Pearl', hex: '#111111', premium: 75000 },
  { id: 'red', name: 'Rallye Red', hex: '#cc0000', premium: 75000 },
  { id: 'blue', name: 'Aegean Blue Metallic', hex: '#1b4079', premium: 75000 },
];

const Configurator = () => {
  const { vehicles, loading } = useVehicles();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Only cars that have color photos (has_colors = 1 in the database).
  // useMemo keeps the same list between renders, so the preload effect below runs only once.
  const carModels = useMemo(() => vehicles.filter((v) => v.has_colors), [vehicles]);

  const [activeCarId, setActiveCarId] = useState(null);
  const [activeColor, setActiveColor] = useState(paintColors[0]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  // Use the chosen car, or the first one until the user picks
  const activeCar = carModels.find((c) => c.id === activeCarId) || carModels[0];

  // Preload every color photo so switching is instant
  useEffect(() => {
    carModels.forEach((car) => {
      paintColors.forEach((color) => {
        const img = new Image();
        img.src = `/images/${car.slug}-${color.id}.jpg`;
      });
    });
  }, [carModels]);

  if (loading) return <div className="configurator-page"><p className="status-text">Loading...</p></div>;
  if (!activeCar) return <div className="configurator-page"><p className="form-error">Could not load cars.</p></div>;

  const totalPrice = activeCar.price + activeColor.premium;

  const handleSendToDealer = async () => {
    setMessage('');
    setError('');
    if (!user) {
      navigate('/login', { state: { from: '/build' } }); // come back here after login
      return;
    }
    setSending(true);
    try {
      const result = await apiFetch('/api/quotes', {
        method: 'POST',
        body: JSON.stringify({ vehicleId: activeCar.id, colorName: activeColor.name }),
      });
      setMessage(result.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="configurator-page">
      <div className="config-header">
        <h1>Build Your Honda</h1>
        <p>Design your perfect vehicle below.</p>
      </div>

      <div className="config-layout">
        {/* LEFT: the picture and price */}
        <div className="config-visuals">
          <div
            className="car-showcase"
            style={{ boxShadow: `0 20px 60px ${activeColor.hex}60`, borderBottom: `5px solid ${activeColor.hex}` }}
          >
            <img
              src={`/images/${activeCar.slug}-${activeColor.id}.jpg`}
              alt={`${activeCar.name} in ${activeColor.name}`}
              className="showcase-img"
            />
          </div>
          <h2 className="price-display">
            Total Price: <span>{formatPrice(totalPrice)}</span>
          </h2>
        </div>

        {/* RIGHT: the choices */}
        <div className="config-controls">
          <div className="control-section">
            <h3>1. Select Model</h3>
            <div className="model-buttons">
              {carModels.map((car) => (
                <button
                  key={car.id}
                  className={`model-btn ${activeCar.id === car.id ? 'active' : ''}`}
                  onClick={() => setActiveCarId(car.id)}
                >
                  {car.name}
                </button>
              ))}
            </div>
          </div>

          <div className="control-section">
            <h3>2. Select Color</h3>
            <p className="color-name">
              {activeColor.name} {activeColor.premium > 0 && `(+${formatPrice(activeColor.premium)})`}
            </p>
            <div className="color-swatches">
              {paintColors.map((color) => (
                <div
                  key={color.id}
                  className={`swatch ${activeColor.id === color.id ? 'active-swatch' : ''}`}
                  style={{ backgroundColor: color.hex }}
                  onClick={() => setActiveColor(color)}
                  role="button"
                  tabIndex="0"
                  aria-label={`Select ${color.name} paint`}
                  aria-pressed={activeColor.id === color.id}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveColor(color);
                    }
                  }}
                ></div>
              ))}
            </div>
          </div>

          <button className="build-btn" onClick={handleSendToDealer} disabled={sending}>
            {sending ? 'Sending...' : user ? 'Send to Dealer' : 'Log in to Send to Dealer'}
          </button>
          {message && <p className="form-success">{message}</p>}
          {error && <p className="form-error">{error}</p>}
        </div>
      </div>
    </div>
  );
};

export default Configurator;
