import React from 'react';
import { Search, FileText, MapPin, ArrowRight } from 'lucide-react';

interface QuickActionCardsProps {
  onSearchClick: () => void;
  onUploadClick: () => void;
  onPharmaciesClick: () => void;
}

export const QuickActionCards: React.FC<QuickActionCardsProps> = ({
  onSearchClick,
  onUploadClick,
  onPharmaciesClick,
}) => {
  return (
    <div className="pg-action-cards-grid">
      {/* Card 1: Search Medicine */}
      <div className="pg-action-card">
        <div>
          <div className="pg-action-icon-badge search">
            <Search size={20} strokeWidth={2.2} />
          </div>
          <h3 className="pg-action-title">Search Medicine</h3>
          <p className="pg-action-desc">
            Check stock in 12 nearby chemists with verified shelf-life & pricing.
          </p>
        </div>
        <button type="button" className="pg-action-link" onClick={onSearchClick}>
          Check availability <ArrowRight size={14} />
        </button>
      </div>

      {/* Card 2: Upload Prescription */}
      <div className="pg-action-card">
        <div>
          <div className="pg-action-icon-badge prescription">
            <FileText size={20} strokeWidth={2.2} />
          </div>
          <h3 className="pg-action-title">Upload Prescription</h3>
          <p className="pg-action-desc">
            Instant digitize & find substitutes matched via licensed pharmacist networks.
          </p>
        </div>
        <button type="button" className="pg-action-link" onClick={onUploadClick}>
          Upload photo or PDF <ArrowRight size={14} />
        </button>
      </div>

      {/* Card 3: Nearby Pharmacies */}
      <div className="pg-action-card">
        <div>
          <div className="pg-action-icon-badge pharmacy">
            <MapPin size={20} strokeWidth={2.2} />
          </div>
          <h3 className="pg-action-title">Nearby Pharmacies</h3>
          <p className="pg-action-desc">
            Browse open verified pharmacies sorted by proximity and live inventory count.
          </p>
        </div>
        <button type="button" className="pg-action-link" onClick={onPharmaciesClick}>
          Explore pharmacies <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
};
