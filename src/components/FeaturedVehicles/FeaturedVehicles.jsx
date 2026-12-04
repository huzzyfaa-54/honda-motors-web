// src/components/FeaturedVehicles/FeaturedVehicles.jsx
import { useState } from 'react';
import { motion } from 'framer-motion';
import './FeaturedVehicles.css';
import { useVehicles } from '../../hooks/useVehicles';
import VehicleCard from '../VehicleCard/VehicleCard.jsx';

const FeaturedVehicles = () => {
  const { vehicles, loading, error } = useVehicles(); // cars now come from the database
  const [searchTerm, setSearchTerm] = useState('');
  const isSearching = searchTerm.trim().length > 0;

  // Searching -> look through ALL cars. Not searching -> show the cars that are not "new".
  const displayedVehicles = isSearching
    ? vehicles.filter((v) => v.name.toLowerCase().includes(searchTerm.toLowerCase()))
    : vehicles.filter((v) => !v.is_new);

  return (
    <section id="explore-lineup" className="featured-vehicles">
      <motion.div className="vehicles-header" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
        <h2>Explore Our Lineup</h2>
        <div className="header-underline"></div>
      </motion.div>

      <div className="search-container">
        <input
          type="text"
          className="search-input"
          placeholder="Search any model..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading && <p className="status-text">Loading cars...</p>}
      {error && <p className="form-error">{error}</p>}
      {isSearching && displayedVehicles.length === 0 && (
        <p className="status-text">No model matches "{searchTerm}".</p>
      )}

      <motion.div
        className="vehicles-grid"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        {displayedVehicles.map((vehicle) => (
          <VehicleCard key={vehicle.id} vehicle={vehicle} />
        ))}
      </motion.div>
    </section>
  );
};

export default FeaturedVehicles;
