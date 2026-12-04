// src/components/VehicleCard/VehicleCard.jsx
import { Link } from 'react-router-dom';
import { formatPrice } from '../../utils/formatPrice';
import './VehicleCard.css';

const VehicleCard = ({ vehicle }) => {
  return (
    // The whole card is now a link to that car's details page
    <Link to={`/vehicle/${vehicle.id}`} className="vehicle-card vehicle-card-link">
      <img src={vehicle.image} alt={vehicle.name} className="card-img" loading="lazy" decoding="async" />

      <div className="card-content">
        <p className="year-badge">2025 • SIGNATURE</p>
        <h3 className="vehicle-name">{vehicle.name}</h3>
        <p className="vehicle-price">{formatPrice(vehicle.price)}</p>

        <div className="specs-row">
          <span>⚡ {vehicle.horsepower}</span>
          <span>⛽ {vehicle.engine}</span>
        </div>
      </div>
    </Link>
  );
};

export default VehicleCard;
