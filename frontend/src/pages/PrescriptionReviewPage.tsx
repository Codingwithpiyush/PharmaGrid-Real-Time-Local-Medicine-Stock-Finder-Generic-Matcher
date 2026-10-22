import React, { useState } from 'react';
import {
  CheckCircle2,
  Trash2,
  Edit2,
  Plus,
  ArrowRight,
  Shield,
  Building2,
  Pill,
  Sparkles
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import '../styles/checkoutFlow.css';

interface ExtractedMedicine {
  id: number;
  name: string;
  categoryTag: string;
  salt: string;
  confidence: number;
  dispenseCount: number;
  unit: string;
}

interface PrescriptionReviewPageProps {
  onNavigateTab?: (tab: string) => void;
  onProceedToCart?: () => void;
  onNavigateToGenericMatch?: () => void;
}

export const PrescriptionReviewPage: React.FC<PrescriptionReviewPageProps> = ({
  onNavigateTab,
  onProceedToCart,
  onNavigateToGenericMatch: _onNavigateToGenericMatch,
}) => {
  const [cartCount, setCartCount] = useState<number>(3);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [medicines, setMedicines] = useState<ExtractedMedicine[]>([
    {
      id: 1,
      name: 'Paracetamol 500mg',
      categoryTag: 'Analgesic',
      salt: 'Paracetamol IP 500mg',
      confidence: 99.4,
      dispenseCount: 10,
      unit: 'tablets',
    },
    {
      id: 2,
      name: 'Azithromycin 500mg',
      categoryTag: 'Antibiotic',
      salt: 'Azithromycin IP 500mg',
      confidence: 98.8,
      dispenseCount: 5,
      unit: 'tablets',
    },
    {
      id: 3,
      name: 'Pantoprazole 40mg',
      categoryTag: 'Antacid / PPI',
      salt: 'Pantoprazole Sodium Gastro-resistant',
      confidence: 97.2,
      dispenseCount: 10,
      unit: 'tablets',
    },
  ]);

  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleQuantity = (id: number, delta: number) => {
    setMedicines((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, dispenseCount: Math.max(1, item.dispenseCount + delta) }
          : item
      )
    );
  };

  const handleRemove = (id: number, name: string) => {
    setMedicines((prev) => prev.filter((item) => item.id !== id));
    showNotification(`Removed ${name} from review.`);
  };

  const handleAddMedicine = () => {
    const newMed: ExtractedMedicine = {
      id: Date.now(),
      name: 'Amoxyclav 625mg',
      categoryTag: 'Antibiotic',
      salt: 'Amoxicillin (500mg) + Clavulanic Acid (125mg)',
      confidence: 99.1,
      dispenseCount: 10,
      unit: 'tablets',
    };
    setMedicines((prev) => [...prev, newMed]);
    showNotification('Added Amoxyclav 625mg to prescription list.');
  };

  const handleConfirmAndProceed = () => {
    setCartCount((c) => c + medicines.length);
    showNotification('Prescription extraction confirmed. Loading reservation cart...');
    if (onProceedToCart) {
      setTimeout(() => onProceedToCart(), 500);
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

      {/* Navbar with active Prescriptions tab */}
      <Navbar
        currentTab="prescriptions"
        onTabChange={(tab) => {
          if (onNavigateTab) onNavigateTab(tab);
        }}
        cartCount={cartCount}
      />

      <main className="pg-flow-main">
        {/* Top Header Tag */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5, color: '#64748b', fontWeight: 600, marginBottom: 12 }}>
          <span style={{ color: '#056b46', display: 'flex', alignItems: 'center', gap: 5, fontWeight: 700 }}>
            <Sparkles size={13} /> OCR Digitized
          </span>
          <span>/</span>
          <span>Prescription Extraction Review</span>
          <span>/</span>
          <span>Order Staging</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6, flexWrap: 'wrap', gap: 10 }}>
          <h1 className="pg-flow-title" style={{ margin: 0 }}>Review Extracted Medicines</h1>
          <span
            style={{
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              color: '#15803d',
              padding: '4px 12px',
              borderRadius: '9999px',
              fontSize: 12,
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            ● {medicines.length} Items Detected
          </span>
        </div>

        <p className="pg-flow-subtitle">
          Please verify the medicines extracted from your prescription. You can edit quantities or remove items.
        </p>

        {/* Two Column Grid */}
        <div className="pg-review-grid">
          {/* Left Column: Medicine Cards List */}
          <div>
            {medicines.map((med) => (
              <div key={med.id} className="pg-review-med-card">
                <div className="pg-review-card-left">
                  <div className="pg-review-thumb-icon">
                    <Pill size={20} color="#056b46" />
                  </div>

                  <div>
                    <div className="pg-review-med-title-row">
                      <span className="pg-review-med-name">{med.name}</span>
                      <span className="pg-review-type-badge">{med.categoryTag}</span>
                    </div>

                    <div className="pg-review-salt-text">
                      Salt Composition: <strong>{med.salt}</strong>
                    </div>

                    <div className="pg-review-ai-match">
                      <CheckCircle2 size={13} color="#056b46" />
                      <span>{med.confidence}% AI Match Confidence</span>
                    </div>
                  </div>
                </div>

                <div className="pg-review-card-right">
                  <div className="pg-stepper-box">
                    <span className="pg-stepper-label">DISPENSE COUNT</span>
                    <div className="pg-stepper-inner">
                      <button
                        type="button"
                        className="pg-stepper-btn"
                        onClick={() => handleQuantity(med.id, -1)}
                      >
                        -
                      </button>
                      <span className="pg-stepper-val">{med.dispenseCount}</span>
                      <button
                        type="button"
                        className="pg-stepper-btn"
                        onClick={() => handleQuantity(med.id, 1)}
                      >
                        +
                      </button>
                    </div>
                    <span style={{ fontSize: 12, color: '#64748b', marginLeft: 2 }}>{med.unit}</span>
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="pg-btn-text-action"
                      onClick={() => showNotification(`Editing dosage schedule for ${med.name}`)}
                    >
                      <Edit2 size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      className="pg-btn-text-action danger"
                      onClick={() => handleRemove(med.id, med.name)}
                    >
                      <Trash2 size={13} /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Add Another Medicine Button */}
            <button
              type="button"
              className="pg-btn-add-another-med"
              onClick={handleAddMedicine}
            >
              <Plus size={16} /> + Add another medicine
            </button>

            {/* Pharmacist Verification Protocol Card */}
            <div
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 14,
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#2563eb',
                  flexShrink: 0,
                }}
              >
                <Shield size={20} />
              </div>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0e1e38', marginBottom: 2 }}>
                  Pharmacist Verification Protocol
                </div>
                <div style={{ fontSize: 12.5, color: '#64748b' }}>
                  Prescription requires pharmacist verification before dispensing. A registered pharmacist will review this slip.
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Original Document Preview & Extraction Summary */}
          <div>
            {/* Original Document Card */}
            <div className="pg-doc-preview-card">
              <div className="pg-doc-preview-header">
                <span className="pg-doc-preview-title">ORIGINAL DOCUMENT</span>
                <span
                  style={{
                    background: '#f0fdf4',
                    color: '#15803d',
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '3px 8px',
                    borderRadius: '9999px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <CheckCircle2 size={11} /> Verified Source
                </span>
              </div>

              {/* Doctor Prescription Slip Visual */}
              <div
                className="pg-doc-img-wrap"
                style={{
                  padding: 16,
                  background: '#ffffff',
                  boxShadow: 'inset 0 0 12px rgba(0,0,0,0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  fontFamily: 'serif',
                }}
              >
                <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: 6 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#0e1e38', fontFamily: 'sans-serif' }}>
                    Dr. Ramesh Sharma, M.D.
                  </div>
                  <div style={{ fontSize: 10, color: '#64748b', fontFamily: 'sans-serif' }}>
                    Indiranagar Speciality Clinic • Reg #KMC-58291
                  </div>
                </div>

                <div style={{ padding: '8px 0', fontSize: 11, lineHeight: 1.6, color: '#1e293b' }}>
                  <div>℞ Paracetamol 500mg — 1 tab tid pc (10 tabs)</div>
                  <div>℞ Azithromycin 500mg — 1 tab od (5 tabs)</div>
                  <div>℞ Pantoprazole 40mg — 1 tab od ac (10 tabs)</div>
                </div>

                <div style={{ borderTop: '1px dashed #cbd5e1', paddingTop: 6, fontSize: 10, color: '#056b46', fontFamily: 'sans-serif', fontWeight: 600 }}>
                  ✓ Digitally Scanned by PharmaGrid OCR Core
                </div>
              </div>

              <div className="pg-doc-meta-row">
                <span>Doc ID: #RX-2025-0891</span>
                <span>Issued: 26 Oct 2025</span>
              </div>
            </div>

            {/* Extraction Summary */}
            <div className="pg-extraction-summary-card">
              <h3 className="pg-extraction-summary-title">Extraction Summary</h3>

              <div className="pg-summary-stat-line">
                <span className="pg-summary-stat-label">Parsed Items</span>
                <span className="pg-summary-stat-val">{medicines.length} Formulations</span>
              </div>

              <div className="pg-summary-stat-line">
                <span className="pg-summary-stat-label">Scheduled Category</span>
                <span className="pg-summary-stat-val">Schedule H &amp; General</span>
              </div>

              <div className="pg-summary-stat-line">
                <span className="pg-summary-stat-label">Est. Local Availability</span>
                <span className="pg-summary-stat-val" style={{ color: '#056b46', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Building2 size={14} /> 4 Pharmacies nearby
                </span>
              </div>

              <div style={{ marginTop: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700 }}>
                  <span style={{ color: '#64748b' }}>OCR Recognition Fidelity</span>
                  <span style={{ color: '#056b46' }}>98.5%</span>
                </div>
                <div className="pg-ocr-fidelity-bar">
                  <div className="pg-ocr-fidelity-fill" />
                </div>
              </div>

              <button
                type="button"
                className="pg-btn-choose-generic"
                onClick={handleConfirmAndProceed}
              >
                Confirm &amp; Continue to Cart <ArrowRight size={16} />
              </button>

              <div style={{ textAlign: 'center', fontSize: 11.5, color: '#64748b', marginTop: 10 }}>
                Zero charges applied at verification step
              </div>
            </div>
          </div>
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

export default PrescriptionReviewPage;
