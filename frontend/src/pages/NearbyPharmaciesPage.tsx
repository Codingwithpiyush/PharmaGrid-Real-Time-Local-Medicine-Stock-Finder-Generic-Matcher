import React, { useState } from 'react';
import {
  Radio,
  CheckCircle2,
  Clock,
  Pill,
  MapPin,
  Navigation,
  Car,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Snowflake,
  FileSpreadsheet,
  X,
  Store,
  Check,
  Zap,
  Tag
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import '../styles/pharmacies.css';

interface PharmacyItem {
  id: string;
  name: string;
  address: string;
  optionTag: string;
  badgeText: string;
  badgeType: 'ready' | 'save' | 'warning';
  dispensingPrice: number;
  originalPrice?: number;
  isOffer?: boolean;
  rebateNote: string;
  stockStatus: string;
  stockType: 'in-stock' | 'low-stock';
  distance: string;
  operatingHours: string;
  pickupMode: string;
  subtext: string;
  isRecommended?: boolean;
  accentType: 'closest' | 'best-value' | 'low-stock';
}

interface NearbyPharmaciesPageProps {
  onNavigateTab?: (tab: string) => void;
  onNavigateToSearch?: (query?: string) => void;
  onProceedToCart?: () => void;
}

const PHARMACY_OPTIONS: PharmacyItem[] = [
  {
    id: 'apollo',
    name: 'Apollo Pharmacy',
    address: '100 Ft Road, HAL 2nd Stage',
    optionTag: 'OPTION 01 • CLOSEST',
    badgeText: 'Ready in 15m',
    badgeType: 'ready',
    dispensingPrice: 201.5,
    rebateNote: 'Standard MRP rate',
    stockStatus: 'In Stock (High)',
    stockType: 'in-stock',
    distance: '0.4 km away',
    operatingHours: 'Open until 11:30 PM',
    pickupMode: 'Curbside & Counter',
    subtext: 'Instant reservation for 45 mins',
    accentType: 'closest',
  },
  {
    id: 'medplus',
    name: 'MedPlus Chemist',
    address: 'CMH Road, Near Metro Pillar 68',
    optionTag: 'OPTION 02 • BEST VALUE',
    badgeText: 'Save ₹3.50',
    badgeType: 'save',
    dispensingPrice: 198.0,
    originalPrice: 201.5,
    isOffer: true,
    rebateNote: 'Automatic retail rebate applied',
    stockStatus: 'In Stock',
    stockType: 'in-stock',
    distance: '0.8 km away',
    operatingHours: 'Open 24x7',
    pickupMode: 'Express Counter Pickup',
    subtext: 'Recommended by Algorithm',
    isRecommended: true,
    accentType: 'best-value',
  },
  {
    id: 'sanjeevani',
    name: 'Sanjeevani Chemist',
    address: '12th Main Road, Indiranagar',
    optionTag: 'OPTION 03',
    badgeText: 'Low Stock',
    badgeType: 'warning',
    dispensingPrice: 201.5,
    rebateNote: 'Standard MRP rate',
    stockStatus: 'Only 2 strips left',
    stockType: 'low-stock',
    distance: '1.4 km away',
    operatingHours: 'Open until 10:00 PM',
    pickupMode: 'In-store Billing',
    subtext: 'Limited quota lock',
    accentType: 'low-stock',
  },
];

export const NearbyPharmaciesPage: React.FC<NearbyPharmaciesPageProps> = ({
  onNavigateTab,
  onNavigateToSearch,
  onProceedToCart,
}) => {
  const [cartCount, setCartCount] = useState<number>(3);
  const [selectedPharmacy, setSelectedPharmacy] = useState<PharmacyItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [syncSeconds, setSyncSeconds] = useState<number>(42);

  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleSelectPharmacy = (pharmacy: PharmacyItem) => {
    setSelectedPharmacy(pharmacy);
  };

  const handleConfirmReservation = () => {
    if (!selectedPharmacy) return;
    setCartCount((c) => c + 1);
    const pharmacyName = selectedPharmacy.name;
    setSelectedPharmacy(null);
    showNotification(
      `Instant 45-Min Hold confirmed at ${pharmacyName}! Transferring to Cart & Reservation...`
    );
    if (onProceedToCart) {
      setTimeout(() => {
        onProceedToCart();
      }, 900);
    }
  };

  return (
    <div className="pg-pharmacies-page">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            background: '#0e1e38',
            color: '#ffffff',
            padding: '12px 20px',
            borderRadius: 10,
            fontSize: 13.5,
            fontWeight: 500,
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.25)',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            animation: 'rxFadeIn 0.2s ease',
          }}
        >
          <span style={{ color: '#34d399', fontSize: 16 }}>●</span>
          {toastMessage}
        </div>
      )}

      {/* Top Navbar with active 'pharmacies' tab */}
      <Navbar
        currentTab="pharmacies"
        onTabChange={(tab) => {
          if (onNavigateTab) {
            onNavigateTab(tab);
          }
        }}
        cartCount={cartCount}
      />

      <main className="pg-pharmacies-main">
        {/* Telemetry Header */}
        <div>
          <div className="pg-telemetry-badge">
            <Radio size={13} strokeWidth={2.4} />
            REAL-TIME DISPENSARY TELEMETRY
          </div>

          <div className="pg-pharmacies-header-row">
            <div>
              <h1 className="pg-pharmacies-title">Compare Nearby Pharmacies</h1>
              <p className="pg-pharmacies-subtitle">
                Comparing stock, distance and pricing for{' '}
                <strong>Augmentin 625 Duo Tablet</strong>
              </p>
            </div>

            <div className="pg-telemetry-status-pills">
              <div className="pg-status-pill verified">
                <CheckCircle2 size={14} color="#056b46" strokeWidth={2.2} />
                <span>Verified Network</span>
              </div>

              <div
                className="pg-status-pill sync"
                onClick={() => {
                  setSyncSeconds(1);
                  showNotification('Synchronizing live inventory telemetry from Indiranagar hubs...');
                }}
                style={{ cursor: 'pointer' }}
                title="Click to refresh telemetry"
              >
                <Clock size={14} strokeWidth={2} />
                <span>Live Sync {syncSeconds}s ago</span>
              </div>
            </div>
          </div>
        </div>

        {/* Medicine Context Card */}
        <div className="pg-med-context-card">
          <div className="pg-med-context-left">
            <div className="pg-med-context-icon">
              <Pill size={24} strokeWidth={1.8} />
            </div>
            <div>
              <div className="pg-med-context-name-row">
                <h3 className="pg-med-context-title">Augmentin 625 Duo Tablet</h3>
                <span className="pg-rx-pill-badge">Rx Required</span>
              </div>
              <p className="pg-med-context-desc">
                Amoxicillin (500mg) + Clavulanic Acid (125mg) • 10 Tablets per Strip
              </p>
            </div>
          </div>

          <div className="pg-med-context-stats">
            <div className="pg-med-stat-item">
              <span className="pg-med-stat-label">AVG MARKET PRICE</span>
              <span className="pg-med-stat-val">₹201.50</span>
            </div>

            <div className="pg-med-stat-item">
              <span className="pg-med-stat-label">CURRENT SEARCH GEO</span>
              <span className="pg-med-stat-val">
                <MapPin size={15} color="#056b46" strokeWidth={2.2} />
                Indiranagar, BLR
              </span>
            </div>

            <div className="pg-med-stat-item">
              <span className="pg-med-stat-label">RADIUS</span>
              <span className="pg-med-stat-val">Within 2.0 km</span>
            </div>
          </div>
        </div>

        {/* 3 Comparison Cards Grid */}
        <div className="pg-pharmacy-grid">
          {PHARMACY_OPTIONS.map((item) => (
            <div
              key={item.id}
              className={`pg-pharmacy-card ${item.accentType}`}
            >
              <div>
                {/* Header row: Option tag and Badge */}
                <div className="pg-card-header-row">
                  <span
                    className={`pg-option-tag ${
                      item.isRecommended ? 'best-value' : ''
                    }`}
                  >
                    {item.optionTag}
                  </span>

                  <span className={`pg-card-badge ${item.badgeType}`}>
                    {item.badgeType === 'ready' && <Zap size={12} />}
                    {item.badgeType === 'save' && <Tag size={12} />}
                    {item.badgeType === 'warning' && <AlertTriangle size={12} />}
                    {item.badgeText}
                  </span>
                </div>

                {/* Pharmacy Name & Address */}
                <h2 className="pg-pharmacy-name">{item.name}</h2>
                <div className="pg-pharmacy-address">
                  <MapPin size={13} color="#64748b" />
                  <span>{item.address}</span>
                </div>

                {/* Price Box */}
                <div
                  className={`pg-price-box ${item.isOffer ? 'highlight' : ''}`}
                >
                  <div
                    className={`pg-price-label ${
                      item.isOffer ? 'highlight' : ''
                    }`}
                  >
                    {item.isOffer ? 'Best Offer Price' : 'Dispensing Price'}
                  </div>

                  <div className="pg-price-main-row">
                    <span className="pg-price-val">
                      ₹{item.dispensingPrice.toFixed(2)}
                    </span>
                    {item.originalPrice && (
                      <span className="pg-price-orig">
                        ₹{item.originalPrice.toFixed(2)}
                      </span>
                    )}
                    <span className="pg-price-unit">/ strip</span>
                  </div>

                  <div
                    className={`pg-price-subtext ${
                      item.isOffer ? 'highlight' : ''
                    }`}
                  >
                    {item.rebateNote}
                  </div>
                </div>

                {/* Key Metrics List */}
                <div className="pg-metrics-list">
                  <div className="pg-metric-row">
                    <span className="pg-metric-label">
                      {item.stockType === 'in-stock' ? (
                        <Check size={14} color="#056b46" strokeWidth={2.4} />
                      ) : (
                        <AlertTriangle size={14} color="#dc2626" strokeWidth={2.4} />
                      )}
                      Stock Status
                    </span>
                    <span
                      className={`pg-metric-val ${
                        item.stockType === 'in-stock' ? 'in-stock' : 'low-stock'
                      }`}
                    >
                      {item.stockStatus}
                    </span>
                  </div>

                  <div className="pg-metric-row">
                    <span className="pg-metric-label">
                      <Navigation size={14} color="#64748b" />
                      Distance
                    </span>
                    <span className="pg-metric-val">{item.distance}</span>
                  </div>

                  <div className="pg-metric-row">
                    <span className="pg-metric-label">
                      <Clock size={14} color="#64748b" />
                      Operating Hours
                    </span>
                    <span className="pg-metric-val">{item.operatingHours}</span>
                  </div>

                  <div className="pg-metric-row">
                    <span className="pg-metric-label">
                      <Car size={14} color="#64748b" />
                      Pickup Mode
                    </span>
                    <span className="pg-metric-val">{item.pickupMode}</span>
                  </div>
                </div>
              </div>

              {/* Action Button & Subtext */}
              <div>
                <button
                  type="button"
                  className="pg-select-btn"
                  onClick={() => handleSelectPharmacy(item)}
                >
                  Select Pharmacy <ArrowRight size={16} />
                </button>
                <div
                  className={`pg-btn-subtext ${
                    item.isRecommended ? 'highlight' : ''
                  }`}
                >
                  {item.subtext}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom 2 Cards Grid: 65% / 35% */}
        <div className="pg-bottom-cards-grid">
          {/* Card Left: Pharmacy Verification Guarantee */}
          <div className="pg-guarantee-card">
            <div className="pg-map-preview-thumb">
              <div className="pg-map-badge">
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: '#10b981',
                    display: 'inline-block',
                  }}
                />
                3 dispensaries in view
              </div>
            </div>

            <div className="pg-guarantee-info">
              <h3 className="pg-guarantee-title">Pharmacy Verification Guarantee</h3>
              <p className="pg-guarantee-desc">
                All listed pharmacies report batch IDs and expiry certifications
                directly via PharmaGrid clinical telemetry. Your reservation holds
                authentic strips safely for instant dispensation.
              </p>

              <div className="pg-guarantee-badges">
                <span className="pg-guarantee-badge-item">
                  <ShieldCheck size={15} color="#056b46" /> Licensed Pharmacists
                </span>
                <span className="pg-guarantee-badge-item">
                  <Snowflake size={15} color="#056b46" /> Cold-Chain Compliant
                </span>
                <span className="pg-guarantee-badge-item">
                  <FileSpreadsheet size={15} color="#056b46" /> Digital GST Invoices
                </span>
              </div>
            </div>
          </div>

          {/* Card Right: Generic Equivalents Available */}
          <div className="pg-generic-box">
            <div>
              <span className="pg-generic-tag">NEED ALTERNATIVE DOSAGE?</span>
              <h3 className="pg-generic-title">Generic Equivalents Available</h3>
              <p className="pg-generic-desc">
                Browse 4 bio-equivalent substitutes approved by CDSCO starting at
                ₹124.00.
              </p>
            </div>

            <button
              type="button"
              className="pg-generic-link-btn"
              onClick={() => {
                if (onNavigateTab) {
                  onNavigateTab('compare');
                } else if (onNavigateToSearch) {
                  onNavigateToSearch('Amoxicillin Clavulanic');
                }
              }}
            >
              View Substitute Formulations <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </main>

      {/* Institutional Footer */}
      <Footer
        onLinkClick={(linkId) => {
          if (linkId === 'home' && onNavigateTab) {
            onNavigateTab('home');
          } else {
            showNotification(`PharmaGrid Info: ${linkId.toUpperCase()} section.`);
          }
        }}
      />

      {/* Reservation Hold Confirmation Modal */}
      {selectedPharmacy && (
        <div
          className="pg-reserve-modal-backdrop"
          onClick={() => setSelectedPharmacy(null)}
        >
          <div
            className="pg-reserve-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pg-reserve-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Store size={22} color="#056b46" />
                <div>
                  <h3 style={{ margin: 0, fontSize: 18, color: '#0e1e38' }}>
                    Confirm Reservation Hold
                  </h3>
                  <div style={{ fontSize: 12, color: '#64748b' }}>
                    {selectedPharmacy.name} • {selectedPharmacy.address}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="pg-rx-icon-btn"
                onClick={() => setSelectedPharmacy(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="pg-reserve-modal-body">
              <div
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 12,
                  padding: 16,
                  marginBottom: 18,
                }}
              >
                <div style={{ fontSize: 12, color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>
                  Selected Medicine
                </div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#0e1e38', marginTop: 4 }}>
                  Augmentin 625 Duo Tablet (1 Strip)
                </div>
                <div style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>
                  Amoxicillin 500mg + Clavulanic Acid 125mg
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: 12,
                    paddingTop: 10,
                    borderTop: '1px solid #e2e8f0',
                  }}
                >
                  <span style={{ fontSize: 13, color: '#64748b' }}>Lock-in Dispensing Rate:</span>
                  <span style={{ fontSize: 18, fontWeight: 800, color: '#056b46' }}>
                    ₹{selectedPharmacy.dispensingPrice.toFixed(2)}
                  </span>
                </div>
              </div>

              <div
                style={{
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: 10,
                  padding: 12,
                  marginBottom: 20,
                  fontSize: 12.5,
                  color: '#166534',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <CheckCircle2 size={16} color="#166534" />
                <span>
                  Hold quota guaranteed for <strong>45 minutes</strong> under registration{' '}
                  <strong>PG-HLD-8821</strong>.
                </span>
              </div>

              <div style={{ display: 'flex', gap: 12 }}>
                <button
                  type="button"
                  style={{
                    flex: 1,
                    background: '#f1f5f9',
                    border: '1px solid #e2e8f0',
                    borderRadius: 10,
                    padding: '12px',
                    fontSize: 13.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                    color: '#334155',
                  }}
                  onClick={() => setSelectedPharmacy(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="pg-select-btn"
                  style={{ flex: 2 }}
                  onClick={handleConfirmReservation}
                >
                  Confirm & Reserve Hold
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NearbyPharmaciesPage;
