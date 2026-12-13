import React, { useState } from 'react';
import {
  ShieldCheck,
  RotateCw,
  ArrowLeft,
  Building2,
  Bookmark,
  ShoppingBag,
  Zap,
  BookOpen,
  Pill,
  CheckCircle2,
  Info,
  Lock,
  Sparkles,
  Layers
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import augmentinImg from '../assets/augmentin.jpg';
import type { MedicineSearchResult } from '../types/medicine';
import { addToCart, getCartCount } from '../utils/cartStore';
import { getStoredLiveLocation } from '../utils/liveLocation';
import '../styles/medicineDetails.css';

interface PharmacyStockRow {
  id: string;
  name: string;
  address: string;
  distance: string;
  distanceNum: number;
  eta: string;
  rating: number;
  ratingCount: number;
  stockText: string;
  stockType: 'in-stock' | 'low-stock';
  openBadge: string;
  openType: 'green' | 'blue';
  price: number;
  isBestPrice?: boolean;
}

interface MedicineDetailsPageProps {
  medicine?: MedicineSearchResult | null;
  onNavigateTab?: (tab: string) => void;
  onBackToSearch?: () => void;
  onNavigateToPharmacies?: () => void;
  onProceedToCart?: () => void;
}

export const MedicineDetailsPage: React.FC<MedicineDetailsPageProps> = ({
  medicine,
  onNavigateTab,
  onBackToSearch,
  onNavigateToPharmacies: _onNavigateToPharmacies,
  onProceedToCart,
}) => {
  const [cartCount, setCartCount] = useState<number>(() => getCartCount());
  const [filterMode, setFilterMode] = useState<'all' | 'nearest' | 'bestPrice'>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const liveLocLabel = (() => {
    const loc = getStoredLiveLocation();
    return loc.label && loc.label !== 'Detecting location...' ? loc.label : 'your live area';
  })();

  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Default pharmaceutical data matching reference screenshot
  const medName = medicine?.name || 'Augmentin 625 Duo Tablet';
  const mfgName = medicine?.manufacturer || 'GLAXOSMITHKLINE PHARMACEUTICALS';
  const activeIng = medicine?.activeIngredient || 'Amoxicillin + Clavulanic Acid';
  const currentPrice = medicine?.standardPrice || 201.5;
  const medImage = medicine?.imageUrl || augmentinImg;

  const initialPharmacies: PharmacyStockRow[] = [
    {
      id: 'apollo',
      name: 'Apollo Pharmacy - 100 Ft Rd',
      address: '#412, 100 Feet Road, HAL 2nd Stage, Indiranagar',
      distance: '0.4 km away',
      distanceNum: 0.4,
      eta: 'Est. ready in 15 mins',
      rating: 4.8,
      ratingCount: 1240,
      stockText: 'In Stock (12 units)',
      stockType: 'in-stock',
      openBadge: 'Open Now',
      openType: 'green',
      price: 201.5,
    },
    {
      id: 'medplus',
      name: 'MedPlus Chemist - CMH Road',
      address: '#82, CMH Road, Chinmaya Mission Hospital Circle',
      distance: '0.8 km away',
      distanceNum: 0.8,
      eta: '30-min express courier',
      rating: 4.6,
      ratingCount: 890,
      stockText: 'In Stock (8 units)',
      stockType: 'in-stock',
      openBadge: 'Open 24 Hours',
      openType: 'blue',
      price: 198.0,
      isBestPrice: true,
    },
    {
      id: 'sanjeevani',
      name: 'Sanjeevani Day & Night',
      address: '#19, Double Road, Domlur Layout Junction',
      distance: '1.4 km away',
      distanceNum: 1.4,
      eta: 'Drive-thru dispensary',
      rating: 4.5,
      ratingCount: 410,
      stockText: 'Low Stock (2 units)',
      stockType: 'low-stock',
      openBadge: 'Open Now',
      openType: 'green',
      price: 201.5,
    },
  ];

  const sortedPharmacies = [...initialPharmacies].sort((a, b) => {
    if (filterMode === 'nearest') return a.distanceNum - b.distanceNum;
    if (filterMode === 'bestPrice') return a.price - b.price;
    return 0;
  });

  const handleReserve = (pharmacyName: string, price: number) => {
    addToCart({
      id: medicine?.id || medName,
      name: medName,
      brandTag: medicine?.prescriptionRequired ? 'Rx Required' : 'OTC Verified',
      details: `${activeIng} • ${mfgName}`,
      batch: 'Batch Verified • 2-Hour Hold',
      price,
      pharmacyName,
      distanceText: 'within 5 km',
    });
    setCartCount(getCartCount());
    showNotification(
      `Instant 2-Hour Hold confirmed at ${pharmacyName} (₹${price.toFixed(
        2
      )}). Moving to Cart & Reservation...`
    );
    if (onProceedToCart) {
      setTimeout(() => {
        onProceedToCart();
      }, 900);
    }
  };

  const handleAddToCart = () => {
    addToCart({
      id: medicine?.id || medName,
      name: medName,
      brandTag: medicine?.prescriptionRequired ? 'Rx Required' : 'OTC Verified',
      details: `${activeIng} • ${mfgName}`,
      batch: 'Batch Verified',
      price: currentPrice,
      pharmacyName: 'Nearby Verified Pharmacy',
      distanceText: 'within 5 km',
    });
    setCartCount(getCartCount());
    showNotification(`Added 1 pack of ${medName} to your cart.`);
  };

  return (
    <div className="pg-med-details-page">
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

      {/* Top Navbar */}
      <Navbar
        currentTab="find"
        onTabChange={(tab) => {
          if (onNavigateTab) {
            onNavigateTab(tab);
          }
        }}
        cartCount={cartCount}
      />

      {/* Top Verified Stock Ticker Bar */}
      <div className="pg-stock-ticker-bar">
        <div className="pg-ticker-left">
          <ShieldCheck size={16} color="#056b46" strokeWidth={2.4} />
          <span>
            <strong>Verified Pharmaceutical Inventory :</strong> Real-time stock checked across{' '}
            <strong>nearby licensed dispensaries</strong> in {liveLocLabel}.
          </span>
        </div>
        <div className="pg-ticker-right">
          <RotateCw size={13} strokeWidth={2.2} />
          <span>Refreshed 4 mins ago</span>
        </div>
      </div>

      <main className="pg-med-details-main">
        {/* Breadcrumb Navigation */}
        <div className="pg-breadcrumb-nav">
          <button
            type="button"
            className="pg-breadcrumb-link"
            onClick={() => {
              if (onBackToSearch) onBackToSearch();
              else if (onNavigateTab) onNavigateTab('find');
            }}
          >
            <ArrowLeft size={14} /> Find Medicines
          </button>
          <span>/</span>
          <span>Antibiotics</span>
          <span>/</span>
          <span className="pg-breadcrumb-current">{medName}</span>
        </div>

        {/* Top 2-Column Hero Grid */}
        <div className="pg-details-hero-grid">
          {/* Left Column: Image Box & Specs */}
          <div>
            <div className="pg-image-showcase-card">
              <div className="pg-image-top-badges">
                <span className="pg-badge-rx-req">
                  <Pill size={11} /> Rx Prescription Required
                </span>
                <span className="pg-badge-genuine">
                  <ShieldCheck size={11} /> 100% Genuine
                </span>
              </div>

              <div className="pg-image-wrapper">
                <img src={medImage} alt={medName} className="pg-med-large-img" />
              </div>

              <div className="pg-image-footer-bar">
                <span>
                  <Layers size={13} color="#64748b" /> Standard Blister Foil Pack
                </span>
                <span>Batch: AGT-9142</span>
              </div>
            </div>

            {/* 3 Spec Boxes below image */}
            <div className="pg-specs-triad">
              <div className="pg-spec-box">
                <div className="pg-spec-label">STORAGE</div>
                <div className="pg-spec-val">&lt; 25°C</div>
                <div className="pg-spec-sub">Dry &amp; cool place</div>
              </div>
              <div className="pg-spec-box">
                <div className="pg-spec-label">SCHEDULE</div>
                <div className="pg-spec-val">Class H</div>
                <div className="pg-spec-sub">Prescription only</div>
              </div>
              <div className="pg-spec-box">
                <div className="pg-spec-label">FORM</div>
                <div className="pg-spec-val">Oral Tab</div>
                <div className="pg-spec-sub">Film-coated</div>
              </div>
            </div>
          </div>

          {/* Right Column: Detailed Info & Pricing */}
          <div className="pg-info-showcase">
            <div className="pg-mfg-row">
              <span className="pg-mfg-name">
                <Building2 size={14} color="#056b46" />
                {mfgName}
              </span>
              <span className="pg-live-pill">
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: '#056b46',
                    display: 'inline-block',
                  }}
                />
                Live Availability
              </span>
            </div>

            <h1 className="pg-details-med-title">{medName}</h1>

            {/* Generic Composition Box */}
            <div className="pg-composition-box">
              <div className="pg-composition-label">GENERIC COMPOSITION &amp; POTENCY</div>
              <div className="pg-composition-content">
                {activeIng.includes('+') ? (
                  <>
                    <strong>{activeIng.split('+')[0].trim()}</strong> &nbsp;+&nbsp;{' '}
                    <strong>{activeIng.split('+')[1].trim()}</strong>
                  </>
                ) : (
                  <strong>{activeIng}</strong>
                )}
              </div>
            </div>

            {/* Packaging Specification & Pricing */}
            <div className="pg-price-packaging-row">
              <div className="pg-packaging-left">
                <span className="pg-packaging-label">Packaging Specification</span>
                <span className="pg-packaging-val">
                  <Pill size={16} color="#64748b" /> Strip of 10 tablets
                </span>
              </div>

              <div className="pg-pricing-right">
                <div className="pg-mrp-strikethrough-row">
                  <span className="pg-mrp-strikethrough">MRP ₹237.00/strip</span>
                  <span className="pg-discount-tag">15% OFF</span>
                </div>
                <div>
                  <span className="pg-main-price-val">₹{currentPrice.toFixed(2)}</span>
                  <span className="pg-main-price-unit"> / strip</span>
                </div>
                <div className="pg-tax-included-note">Inclusive of all applicable medical taxes</div>
              </div>
            </div>

            {/* Action CTAs */}
            <div className="pg-details-cta-row">
              <button
                type="button"
                className="pg-btn-reserve-cta"
                onClick={() => handleReserve('Apollo Pharmacy (100 Ft Rd)', currentPrice)}
              >
                <Bookmark size={18} /> Reserve Medicine
              </button>

              <button
                type="button"
                className="pg-btn-cart-cta"
                onClick={handleAddToCart}
              >
                <ShoppingBag size={18} /> Add to Cart
              </button>
            </div>

            {/* Trust Assurance Row */}
            <div className="pg-details-trust-row">
              <span>
                <CheckCircle2 size={14} color="#056b46" /> GSK Authenticated
              </span>
              <span>
                <Zap size={14} color="#056b46" /> Instant Hold 2 Hrs
              </span>
              <span>
                <ShieldCheck size={14} color="#056b46" /> Free Rx Validation
              </span>
            </div>
          </div>
        </div>

        {/* Clinical Monograph & Guidelines Section */}
        <div className="pg-monograph-section">
          <div className="pg-monograph-header">
            <h2 className="pg-monograph-title">
              <BookOpen size={18} color="#056b46" /> Clinical Monograph &amp; Guidelines
            </h2>
            <span className="pg-monograph-verified-badge">Pharmacopoeia Verified</span>
          </div>

          <div className="pg-monograph-cards-grid">
            {/* Box 1: About & Indications */}
            <div className="pg-mono-card">
              <div className="pg-mono-card-top">
                <span className="pg-mono-card-title">
                  <Sparkles size={16} color="#0284c7" /> About &amp; Therapeutic Indications
                </span>
                <span className="pg-mono-badge blue">Antibacterial</span>
              </div>
              <p className="pg-mono-desc">
                {medName} is a broad-spectrum penicillin-class antibiotic composed of Amoxicillin and
                Clavulanate Potassium. Indicated specifically for bacterial infections of the
                respiratory tract (sinusitis, pneumonia, bronchitis), ENT (ear, nose, throat), and
                acute skin and soft tissue structures. Clavulanic acid inhibits beta-lactamase
                enzymes, preventing bacterial resistance to Amoxicillin.
              </p>
              <div className="pg-mono-tags-row">
                <span className="pg-mono-tag">Respiratory Infections</span>
                <span className="pg-mono-tag">Sinusitis &amp; ENT</span>
                <span className="pg-mono-tag">Skin &amp; Dermal Lesions</span>
              </div>
            </div>

            {/* Box 2: Safety & Regimen */}
            <div className="pg-mono-card">
              <div className="pg-mono-card-top">
                <span className="pg-mono-card-title">
                  <ShieldCheck size={16} color="#15803d" /> Safety Precautions &amp; Regimen Adherence
                </span>
                <span className="pg-mono-badge green">Strict Protocol</span>
              </div>
              <p className="pg-mono-desc">
                Take with meals to prevent gastrointestinal intolerance and optimize absorption. Always
                complete the entire prescribed course uninterrupted even if symptom relief occurs
                early; premature cessation may lead to bacterial resistance. Avoid consumption with
                high alcohol volume. Inform physician if you have a history of hepatic dysfunction or
                penicillin hypersensitivity.
              </p>
              <div className="pg-mono-protocol-row">
                <span className="pg-protocol-item">
                  <CheckCircle2 size={13} color="#056b46" /> Administer strictly with or after meals
                </span>
                <span className="pg-protocol-item">
                  <CheckCircle2 size={13} color="#056b46" /> Never skip doses to avoid drug resistance
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Available at Nearby Pharmacies Section */}
        <div className="pg-nearby-section">
          <div className="pg-nearby-top-row">
            <div>
              <div className="pg-nearby-tag">
                <Zap size={13} /> LIVE GEO-SYNCHRONIZED INVENTORY
              </div>
              <h2 className="pg-nearby-title">Available at nearby pharmacies</h2>
              <p className="pg-nearby-subtitle">
                Dispensation priority within Indiranagar corridor. Direct pickup or 45-min courier delivery.
              </p>
            </div>

            <div className="pg-pharmacy-filters">
              <button
                type="button"
                className={`pg-filter-btn ${filterMode === 'all' ? 'active' : ''}`}
                onClick={() => setFilterMode('all')}
              >
                All (3 Verified)
              </button>
              <button
                type="button"
                className={`pg-filter-btn ${filterMode === 'nearest' ? 'active' : ''}`}
                onClick={() => setFilterMode('nearest')}
              >
                Nearest First
              </button>
              <button
                type="button"
                className={`pg-filter-btn ${filterMode === 'bestPrice' ? 'active' : ''}`}
                onClick={() => setFilterMode('bestPrice')}
              >
                Best Price
              </button>
            </div>
          </div>

          {/* Pharmacy Rows */}
          <div className="pg-pharmacy-rows-list">
            {sortedPharmacies.map((item) => (
              <div key={item.id} className="pg-pharmacy-row-card">
                {item.isBestPrice && (
                  <div className="pg-best-price-badge">
                    BEST PRICE • Cheapest nearby
                  </div>
                )}

                <div className="pg-row-left">
                  <div className="pg-pharmacy-icon-box">
                    <Building2 size={22} strokeWidth={2} />
                  </div>

                  <div>
                    <div className="pg-pharmacy-header-line">
                      <span className="pg-row-pharmacy-name">{item.name}</span>
                      <span
                        className={`pg-stock-badge ${
                          item.stockType === 'in-stock' ? 'in-stock' : 'low-stock'
                        }`}
                      >
                        ● {item.stockText}
                      </span>
                      <span
                        className={`pg-open-badge ${
                          item.openType === 'blue' ? 'blue' : ''
                        }`}
                      >
                        {item.openBadge}
                      </span>
                    </div>

                    <div className="pg-row-meta-line">
                      <span>{item.distance}</span>
                      <span>&nbsp;•&nbsp;</span>
                      <span>{item.eta}</span>
                      <span>&nbsp;•&nbsp;</span>
                      <span style={{ color: '#d97706', fontWeight: 600 }}>
                        ★ {item.rating}
                      </span>
                      <span style={{ color: '#94a3b8' }}>
                        &nbsp;({item.ratingCount.toLocaleString()} ratings)
                      </span>
                    </div>

                    <div className="pg-row-address">{item.address}</div>
                  </div>
                </div>

                <div className="pg-row-right">
                  <div className="pg-row-price-block">
                    <div className="pg-row-price-label">Inventory Price</div>
                    <div className="pg-row-price-val">₹{item.price.toFixed(2)}</div>
                  </div>

                  <button
                    type="button"
                    className="pg-btn-select-reserve"
                    onClick={() => handleReserve(item.name, item.price)}
                  >
                    Select &amp; Reserve
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Official Clinical Advisory Card */}
        <div className="pg-clinical-advisory-card">
          <Info size={22} className="pg-advisory-icon" />
          <div>
            <h3 className="pg-advisory-title">
              Official Clinical Advisory &amp; Dispensation Protocol
            </h3>
            <p className="pg-advisory-text">
              The pharmaceutical information provided above is compiled strictly for educational and
              informational references by registered medical systems. {medName} is a potent
              prescription antimicrobial requiring valid sign-off from a certified healthcare
              practitioner. Do not initiate, alter, or discontinue antibiotic therapy without direct
              medical supervision. PharmaGrid enforces strict regulatory adherence under Central Drugs
              Standard Control Organization (CDSCO) guidelines; all partner pharmacies will mandatorily
              verify your physical or signed digital prescription before handing over or dispatching
              medication.
            </p>
            <div className="pg-advisory-badges">
              <span className="pg-advisory-badge-item">
                <CheckCircle2 size={14} color="#056b46" /> CDSCO Monitored
              </span>
              <span className="pg-advisory-badge-item">
                <Lock size={14} color="#056b46" /> Secure Prescription Encryption
              </span>
              <span className="pg-advisory-badge-item">
                <ShieldCheck size={14} color="#056b46" /> Licensed Pharmacist Hand-off
              </span>
            </div>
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
    </div>
  );
};

export default MedicineDetailsPage;
