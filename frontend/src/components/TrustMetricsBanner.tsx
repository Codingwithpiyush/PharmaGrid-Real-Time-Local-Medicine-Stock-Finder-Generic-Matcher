import React from 'react';
import { ShieldCheck } from 'lucide-react';

export const TrustMetricsBanner: React.FC = () => {
  return (
    <div className="pg-trust-banner">
      <div className="pg-trust-left">
        <div className="pg-trust-icon-box">
          <ShieldCheck size={24} strokeWidth={2.3} />
        </div>
        <div>
          <div className="pg-trust-title">100% Licensed Dispensaries</div>
          <div className="pg-trust-subtitle">
            Central Drugs Standard Control Organisation (CDSCO) compliant inventory tracking.
          </div>
        </div>
      </div>

      <div className="pg-trust-metrics">
        <div className="pg-metric-item">
          <div className="pg-metric-value">3 min</div>
          <div className="pg-metric-label">Average reservation hold</div>
        </div>
        <div className="pg-metric-item">
          <div className="pg-metric-value green">98.6%</div>
          <div className="pg-metric-label">Stock telemetry precision</div>
        </div>
      </div>
    </div>
  );
};
