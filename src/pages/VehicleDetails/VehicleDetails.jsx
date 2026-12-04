// src/pages/VehicleDetails/VehicleDetails.jsx
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import TestDriveModal from '../../components/TestDriveModal/TestDriveModal.jsx';
import { apiFetch } from '../../api';
import { formatPrice } from '../../utils/formatPrice';
import './VehicleDetails.css';

const VehicleDetails = () => {
  const { id } = useParams(); // the ":id" part of /vehicle/:id
  // We remember WHICH id we loaded. If it's not the id in the address yet, we're still loading.
  const [result, setResult] = useState({ id: null, vehicle: null, error: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Load this one car from the database whenever the id in the address changes
  useEffect(() => {
    apiFetch(`/api/vehicles/${id}`)
      .then((data) => setResult({ id, vehicle: data, error: '' }))
      .catch((err) => setResult({ id, vehicle: null, error: err.message }));
  }, [id]);

  const loading = result.id !== id;
  const { vehicle, error } = result;

  if (loading) {
    return <section className="details-container"><p className="status-text">Loading...</p></section>;
  }

  if (error || !vehicle) {
    return (
      <section className="details-container" style={{ textAlign: 'center' }}>
        <h2>Vehicle Not Found</h2>
        <Link to="/models" className="back-link">← See all models</Link>
      </section>
    );
  }

  return (
    <section className="details-container">
      <Link to="/models" className="back-link">← Back to Models</Link>

      <img src={vehicle.image} alt={vehicle.name} className="details-img" />

      <div className="details-card">
        <h1 className="details-title">{vehicle.name}</h1>
        <p className="details-price">Starting at {formatPrice(vehicle.price)}</p>
        <p className="details-desc">{vehicle.description}</p>

        <ul className="details-specs">
          <li><span>Engine</span><strong>{vehicle.engine}</strong></li>
          <li><span>Capacity</span><strong>{vehicle.capacity}</strong></li>
          <li><span>Power</span><strong>{vehicle.horsepower}</strong></li>
        </ul>

        <button className="test-drive-btn" onClick={() => setIsModalOpen(true)}>
          Book Test Drive
        </button>
      </div>

      <TestDriveModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        vehicleId={vehicle.id}
        vehicleName={vehicle.name}
      />
    </section>
  );
};

export default VehicleDetails;
