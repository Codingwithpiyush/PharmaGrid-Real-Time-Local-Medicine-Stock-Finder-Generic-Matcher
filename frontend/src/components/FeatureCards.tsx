import React from 'react';
import { Store, PiggyBank, Clock } from 'lucide-react';

export const FeatureCards: React.FC = () => {
  return (
    <div className="feature-cards-grid">
      {/* Card 1: Live Local Stock */}
      <div className="feature-card">
        <div className="feature-icon-badge mint">
          <Store size={22} strokeWidth={2.2} />
        </div>
        <h3 className="feature-title">Live Local<br />Stock</h3>
        <p className="feature-desc">Real-time pharmacy shelf updates</p>
      </div>

      {/* Card 2: Best Generic Prices */}
      <div className="feature-card">
        <div className="feature-icon-badge blue">
          <PiggyBank size={22} strokeWidth={2.2} />
        </div>
        <h3 className="feature-title">Best Generic<br />Prices</h3>
        <p className="feature-desc">Save up to 70% with verified salts</p>
      </div>

      {/* Card 3: 15-Min Instant Hold */}
      <div className="feature-card">
        <div className="feature-icon-badge mint">
          <Clock size={22} strokeWidth={2.2} />
        </div>
        <h3 className="feature-title">15–Min Instant<br />Hold</h3>
        <p className="feature-desc">Reserve critical meds for easy pickup</p>
      </div>
    </div>
  );
};
