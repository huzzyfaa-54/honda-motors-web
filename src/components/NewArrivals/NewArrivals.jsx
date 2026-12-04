// src/components/NewArrivals/NewArrivals.jsx
import { motion } from 'framer-motion';
import { useVehicles } from '../../hooks/useVehicles';
import VehicleCard from '../VehicleCard/VehicleCard.jsx';
import './NewArrivals.css';

const NewArrivals = () => {
  const { vehicles } = useVehicles();
  const arrivals = vehicles.filter((v) => v.is_new); // is_new = 1 in the database

  return (
    <section id="new-arrivals-section" className="new-arrivals">
      <h2>New Arrivals</h2>
      <motion.div
        className="vehicles-grid"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        {arrivals.map((vehicle) => (
          <VehicleCard key={vehicle.id} vehicle={vehicle} />
        ))}
      </motion.div>
    </section>
  );
};

export default NewArrivals;
