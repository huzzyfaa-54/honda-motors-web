// src/pages/AboutPage/AboutPage.jsx
import { useEffect } from 'react';
import './AboutPage.css';

const milestones = [
  { year: '1948', title: 'Foundation', desc: 'Soichiro Honda incorporates Honda Motor Co. Ltd in Hamamatsu.' },
  { year: '1963', title: 'First Automobile', desc: 'Production of the T360 mini-truck and S500 sports car begins.' },
  { year: '1986', title: 'Acura Launch', desc: 'The first Japanese luxury automotive brand debuts in North America.' },
  { year: '2025', title: 'Carbon Neutrality', desc: 'Accelerating towards a zero-emission future through electrification.' },
];

const AboutPage = () => {
  // Fade each timeline card in when it scrolls into view
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('active');
          observer.unobserve(e.target); // animate once, then stop watching it
        }
      });
    }, { threshold: 0.2 });
    document.querySelectorAll('.timeline-item').forEach((el) => observer.observe(el));

    return () => observer.disconnect(); // stop watching when we leave the page
  }, []);

  return (
    <div className="about-container">
      {/* HERO: full screen photo that fades into black at the bottom */}
      <section className="about-hero">
        <img src="/images/about-hero.jpg" alt="Honda Accord" className="about-hero-img" />
        <div className="about-hero-overlay"></div>

        <div className="about-hero-content">
          <span className="about-badge">OUR STORY</span>
          <h1>
            Driven by Dreams.<br />
            <span className="red-text">Inspired by Innovation.</span>
          </h1>
          <p>
            For over seven decades, Honda has transformed imagination into engineering excellence,
            crafting the future of mobility through passion and precision.
          </p>
        </div>

        <a href="#journey" className="scroll-hint" aria-label="Scroll to our journey">
          <span>Scroll</span>
          <span className="scroll-arrow">↓</span>
        </a>
      </section>

      {/* TIMELINE */}
      <section id="journey" className="timeline-section">
        <h2 className="timeline-title">Our Journey</h2>
        <div className="timeline-container">
          <div className="timeline-line"></div>
          {milestones.map((item) => (
            <div key={item.year} className="timeline-item">
              <div className="dot"></div>
              <div className="card">
                <div className="year">{item.year}</div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
