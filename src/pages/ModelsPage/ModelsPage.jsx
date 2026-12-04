// src/pages/ModelsPage/ModelsPage.jsx
import { useState } from 'react';
import VehicleModal from '../../components/VehicleModal/VehicleModal';
import { useVehicles } from '../../hooks/useVehicles';
import './ModelsPage.css';

const ModelsPage = () => {
  const { vehicles, loading, error } = useVehicles();
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  return (
    <div className="models-page">
      <div className="models-header">
        <h1>All Models</h1>
        <p>Choose a car to see its details.</p>
      </div>

      {loading && <p className="status-text">Loading cars...</p>}
      {error && <p className="form-error">{error}</p>}

      <div className="models-grid">
        {vehicles.map((car) => (
          <div key={car.id} className="model-card">
            <img src={car.image} alt={car.name} className="model-card-img" loading="lazy" decoding="async" />
            <div className="model-card-content">
              <h3>{car.name}</h3>
              <p>{car.description}</p>
              <button className="btn-details" onClick={() => setSelectedVehicle(car)}>
                VIEW DETAILS
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedVehicle && (
        <VehicleModal vehicle={selectedVehicle} onClose={() => setSelectedVehicle(null)} />
      )}
    </div>
  );
};

export default ModelsPage;
