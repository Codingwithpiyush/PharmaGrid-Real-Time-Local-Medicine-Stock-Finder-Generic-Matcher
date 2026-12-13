import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Building2,
  ArrowRight,
  ShieldCheck,
  Clock,
  Sparkles,
  ExternalLink,
  FlaskConical,
  Activity,
  Layers,
  Repeat
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import augmentinImg from '../assets/augmentin.jpg';
import '../styles/checkoutFlow.css';

interface GenericSubstitutionPageProps {
  onNavigateTab?: (tab: string) => void;
  onBackToReview?: () => void;
  onProceedToCart?: () => void;
}

export const GenericSubstitutionPage: React.FC<GenericSubstitutionPageProps> = ({
  onNavigateTab,
  onBackToReview,
  onProceedToCart,
}) => {
  const [selectedChoice, setSelectedChoice] = useState<'brand' | 'generic'>('generic');
  const [cartCount, setCartCount] = useState<number>(3);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleSelectChoice = (choice: 'brand' | 'generic') => {
    setSelectedChoice(choice);
    setCartCount((c) => c + 1);
    if (choice === 'generic') {
      showNotification('Selected Amoxyclav 625 (Cipla Generic). ₹128.00 saved!');
    } else {
      showNotification('Prescribed brand retained: Augmentin 625 Duo.');
    }
    if (onProceedToCart) {
      setTimeout(() => onProceedToCart(), 600);
    }
  };

  return (
    <div className="pg-flow-page">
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

      {/* Navbar with Compare tab active */}
      <Navbar
        currentTab="compare"
        onTabChange={(tab) => {
          if (onNavigateTab) onNavigateTab(tab);
        }}
        cartCount={cartCount}
      />

      <main className="pg-flow-main">
        {/* Breadcrumb & CDSCO Matrix badge */}
        <div className="pg-flow-breadcrumb-bar">
          <div className="pg-flow-breadcrumb">
            <button
              type="button"
              className="pg-flow-back-btn"
              onClick={() => {
                if (onBackToReview) onBackToReview();
                else if (onNavigateTab) onNavigateTab('prescriptions');
              }}
            >
              <ArrowLeft size={14} /> Prescription Review
            </button>
            <span>/</span>
            <span style={{ color: '#0e1e38', fontWeight: 600 }}>Generic Substitution Engine</span>
          </div>

          <div className="pg-cdsco-pill">
            <ShieldCheck size={14} color="#15803d" />
            CDSCO Bio-Equivalence Matrix v4.2
          </div>
        </div>

        {/* Title & Subtitle */}
        <div>
          <div className="pg-flow-pretitle">
            <span>THERAPEUTIC BIO-MATCH</span>
            <span>•</span>
            <span style={{ color: '#64748b' }}>Batch Cert #IN-8921-A</span>
          </div>
          <h1 className="pg-flow-title">Generic Alternatives</h1>
          <p className="pg-flow-subtitle">
            Save up to 64% by choosing CDSCO-verified bio-equivalent generic salts. Identical
            bioavailability, potency, and clinical action.
          </p>
        </div>

        {/* Comparison Dual Grid */}
        <div className="pg-sub-compare-grid">
          {/* Card 1: Prescribed Brand */}
          <div className={`pg-sub-card ${selectedChoice === 'brand' ? 'selected' : ''}`}>
            <div>
              <div className="pg-sub-card-top-tag">
                <span className="pg-tag-prescribed">PRESCRIBED BRAND</span>
                <span style={{ color: '#94a3b8' }}>
                  <Layers size={14} />
                </span>
              </div>

              <div className="pg-sub-med-info-row">
                <div className="pg-sub-thumb">
                  <img src={augmentinImg} alt="Augmentin 625 Duo" />
                </div>
                <div>
                  <h2 className="pg-sub-med-name">Augmentin 625 Duo</h2>
                  <div className="pg-sub-med-mfg">GlaxoSmithKline (Branded)</div>
                </div>
              </div>

              <div className="pg-sub-details-box">
                <div style={{ marginBottom: 10 }}>
                  <div className="pg-sub-detail-label">ACTIVE THERAPEUTIC SALT</div>
                  <div className="pg-sub-detail-val">
                    Amoxicillin (500mg) + Clavulanic Acid (125mg)
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div>
                    <div className="pg-sub-detail-label">DOSAGE FORM</div>
                    <div className="pg-sub-detail-val" style={{ fontSize: 13 }}>
                      Film-coated Tablet
                    </div>
                  </div>
                  <div>
                    <div className="pg-sub-detail-label">SAFETY INDEX</div>
                    <div className="pg-sub-detail-val" style={{ color: '#056b46', fontSize: 13 }}>
                      Standard CDSCO
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="pg-sub-price-row">
                <div className="pg-sub-price-label">Retail Price</div>
                <div>
                  <span className="pg-sub-price-num">₹201.50</span>
                  <span className="pg-sub-price-unit"> per 10 tablets</span>
                </div>
              </div>

              <button
                type="button"
                className="pg-btn-stick-brand"
                onClick={() => handleSelectChoice('brand')}
              >
                Stick with Brand <ArrowRight size={15} />
              </button>
            </div>
          </div>

          {/* Center 100% Bio-Equal Connector */}
          <div className="pg-sub-connector">
            <div className="pg-sub-connector-circle">
              <Repeat size={18} strokeWidth={2.4} />
            </div>
            <div className="pg-bio-equal-text">100% BIO-EQUAL</div>
            <div className="pg-bio-equal-sub">Molecular Match</div>
          </div>

          {/* Card 2: Recommended Generic */}
          <div className={`pg-sub-card recommended ${selectedChoice === 'generic' ? 'selected' : ''}`}>
            <div>
              <div className="pg-sub-card-top-tag">
                <span className="pg-tag-recommended">
                  <Sparkles size={13} /> RECOMMENDED GENERIC
                </span>
                <span className="pg-tag-lower-cost">64% LOWER COST</span>
              </div>

              <div className="pg-sub-med-info-row">
                <div className="pg-sub-thumb" style={{ background: '#f0fdf4' }}>
                  <img src={augmentinImg} alt="Amoxyclav 625" style={{ filter: 'hue-rotate(90deg)' }} />
                </div>
                <div>
                  <h2 className="pg-sub-med-name">Amoxyclav 625</h2>
                  <div className="pg-sub-med-mfg">Cipla Ltd • WHO-GMP Certified</div>
                </div>
              </div>

              <div className="pg-sub-details-box generic">
                <div style={{ marginBottom: 10 }}>
                  <div className="pg-sub-detail-label" style={{ color: '#15803d' }}>
                    IDENTICAL ACTIVE SALT
                  </div>
                  <div className="pg-sub-detail-val">
                    Amoxicillin (500mg) + Clavulanic Acid (125mg)
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#166534', fontSize: 12.5, fontWeight: 600 }}>
                  <Building2 size={13} color="#056b46" />
                  <span>Apollo Pharmacy (0.4 km away • In Stock)</span>
                </div>
              </div>

              <div className="pg-realized-savings-banner">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle2 size={16} />
                  <span>Your Realized Savings: <strong>Save ₹128.00 per strip</strong></span>
                </div>
                <span className="pg-savings-percent-badge">-64%</span>
              </div>
            </div>

            <div>
              <div className="pg-sub-price-row">
                <div className="pg-sub-price-label">Generic Price</div>
                <div>
                  <span className="pg-sub-price-num green">₹73.50</span>
                  <span className="pg-sub-price-unit"> per 10 tablets</span>
                </div>
              </div>

              <button
                type="button"
                className="pg-btn-choose-generic"
                onClick={() => handleSelectChoice('generic')}
              >
                <CheckCircle2 size={18} /> Choose Generic &amp; Save ₹128
              </button>
            </div>
          </div>
        </div>

        {/* Scientific Bio-Equivalence Telemetry */}
        <div className="pg-sub-telemetry-card">
          <div className="pg-sub-telemetry-header">
            <div>
              <div className="pg-sub-telemetry-title">Scientific Bio-Equivalence Telemetry</div>
              <div style={{ fontSize: 12, color: '#64748b' }}>
                Laboratory pharmacokinetics verified by the Central Drugs Standard Control Organisation (CDSCO)
              </div>
            </div>
            <div className="pg-sub-telemetry-parity">
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#059669', display: 'inline-block' }} />
              99.8% Bioavailability Parity
            </div>
          </div>

          <div className="pg-telemetry-trio">
            <div className="pg-telemetry-item">
              <div className="pg-telemetry-item-icon">
                <FlaskConical size={18} />
              </div>
              <div>
                <div className="pg-telemetry-item-title">Same Active Molecule</div>
                <div className="pg-telemetry-item-desc">
                  Both formulations utilize identical pharmaceutical grade Amoxicillin trihydrate
                  and potassium clavulanate.
                </div>
              </div>
            </div>

            <div className="pg-telemetry-item">
              <div className="pg-telemetry-item-icon">
                <Clock size={18} />
              </div>
              <div>
                <div className="pg-telemetry-item-title">Identical Absorption Rate</div>
                <div className="pg-telemetry-item-desc">
                  Peak serum concentration (Tmax: 1.2 hrs) and clearance half-life replicate the
                  originator clinical standard.
                </div>
              </div>
            </div>

            <div className="pg-telemetry-item">
              <div className="pg-telemetry-item-icon">
                <ShieldCheck size={18} />
              </div>
              <div>
                <div className="pg-telemetry-item-title">Rigorous WHO-GMP Quality</div>
                <div className="pg-telemetry-item-desc">
                  Manufactured under the identical sterile cleanroom benchmarks required for global
                  hospital distribution.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Informational Advisory Notice */}
        <div
          style={{
            background: '#f0f9ff',
            border: '1px solid #e0f2fe',
            borderRadius: 14,
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            fontSize: 13,
            color: '#334155',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Activity size={18} color="#0284c7" />
            <span>
              Generic alternatives contain the exact same active therapeutic salts and bio-equivalence.
              Confirm with your pharmacist or doctor before switching.
            </span>
          </div>

          <a
            href="#cdsco-protocols"
            onClick={(e) => {
              e.preventDefault();
              alert('CDSCO Rule 65: Registered pharmacists may dispense generic equivalents of identical salt, strength, and dosage form upon patient confirmation.');
            }}
            style={{
              color: '#0284c7',
              fontWeight: 700,
              fontSize: 12.5,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              whiteSpace: 'nowrap',
            }}
          >
            Learn More <ExternalLink size={13} />
          </a>
        </div>
      </main>

      {/* Footer */}
      <Footer
        onLinkClick={(id) => {
          if (id === 'home' && onNavigateTab) onNavigateTab('home');
        }}
      />
    </div>
  );
};

export default GenericSubstitutionPage;
