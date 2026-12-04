import { Link } from 'react-router-dom'; // 1. Import Link
import './Hero.css';

const Hero = () => {
  return (
    <section className="premium-hero">
      <div className="hero-background">
        <img src="/images/honda-dark-hero.jpg" alt="Honda Flagship" className="hero-img" />
        <div className="hero-overlay"></div>
      </div>

      <div className="hero-content">
        <div className="hero-badge">
          <span>★</span> THE NEW 2025 COLLECTION
        </div>
        
        <h1 className="hero-title">
          The Power of <br />
          <span className="text-accent">Dreams.</span>
        </h1>
        
        <p className="hero-subtitle">
          Experience the pinnacle of Japanese engineering. Every detail crafted 
          to perfection, every journey transformed into an event.
        </p>
        
        <div className="hero-actions">
          {/* A <Link> styled as a button (a <button> inside a <Link> is not valid HTML) */}
          <Link to="/models" className="btn-primary">Explore Models →</Link>
          <Link to="/build" className="btn-secondary">Build &amp; Price</Link>
        </div>
      </div>
    </section>
  );
};

export default Hero;