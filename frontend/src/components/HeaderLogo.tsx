import React from 'react';
import logoImg from '../assets/pharmagrid-logo.png';

export const HeaderLogo: React.FC = () => {
  return (
    <header className="auth-header">
      <div className="brand-logo-container">
        <img
          src={logoImg}
          alt="PharmaGrid Logo"
          className="brand-emblem"
          loading="eager"
        />
        <div className="brand-info">
          <div className="brand-title">
            Pharma<span>Grid</span>
          </div>
          <div className="brand-tagline">
            Find Your Medicine Fast • Search Local Pharmacies
          </div>
        </div>
      </div>

      <div className="verified-network-badge">
        <span className="badge-dot" />
        <span>Verified Pharmacy Network</span>
      </div>

      <h1 className="hero-title">Find Your Medicine Nearby</h1>
      <p className="hero-subtitle">
        Search local pharmacies, check availability, compare prices and reserve medicines.
      </p>
    </header>
  );
};
