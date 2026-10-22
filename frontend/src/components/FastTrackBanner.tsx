import React from 'react';

interface FastTrackBannerProps {
  onRequestMedicine?: () => void;
  onContactSupport?: () => void;
}

export const FastTrackBanner: React.FC<FastTrackBannerProps> = ({
  onRequestMedicine,
  onContactSupport,
}) => {
  return (
    <div className="pg-fast-track-card" id="fastTrackBanner">
      <div>
        <div className="pg-section-overline">EMERGENCY & SPECIALTY SOURCING</div>
        <h3 className="pg-fast-track-title">Can't find your exact dosage?</h3>
        <p className="pg-fast-track-desc">
          Request an instant pharmacy-to-pharmacy transfer or upload your prescription to match verified generic equivalents across our regional inventory network.
        </p>
      </div>

      <div className="pg-fast-track-actions">
        <button
          type="button"
          className="pg-btn-support"
          id="btnFastTrackSupport"
          onClick={() => {
            if (onContactSupport) onContactSupport();
            else alert('PharmaGrid Support Desk: Available 24/7 for emergency sourcing inquiries.');
          }}
        >
          Contact Support
        </button>
        <button
          type="button"
          className="pg-btn-request-med"
          id="btnFastTrackRequest"
          onClick={() => {
            if (onRequestMedicine) onRequestMedicine();
            else alert('Medicine Request feature: Tell our network what formulation you require.');
          }}
        >
          Request Medicine
        </button>
      </div>
    </div>
  );
};
