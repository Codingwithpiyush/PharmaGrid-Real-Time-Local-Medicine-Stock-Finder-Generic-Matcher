import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { HeaderLogo } from './components/HeaderLogo';
import { AuthCard } from './components/AuthCard';
import { FeatureCards } from './components/FeatureCards';
import { HomePage } from './pages/HomePage';
import { SearchMedicinePage } from './pages/SearchMedicinePage';
import { UploadPrescriptionPage } from './pages/UploadPrescriptionPage';
import { NearbyPharmaciesPage } from './pages/NearbyPharmaciesPage';
import { MedicineDetailsPage } from './pages/MedicineDetailsPage';
import { GenericSubstitutionPage } from './pages/GenericSubstitutionPage';
import { PrescriptionReviewPage } from './pages/PrescriptionReviewPage';
import { CartReservationPage } from './pages/CartReservationPage';
import { DeliveryAddressPage } from './pages/DeliveryAddressPage';
import { PharmaGridLoader } from './components/PharmaGridLoader';
import type { MedicineSearchResult } from './types/medicine';
import augmentinImg from './assets/augmentin.jpg';
import './styles/index.css';

const DEFAULT_AUGMENTIN: MedicineSearchResult = {
  id: 104,
  name: 'Augmentin 625 Duo Tablet',
  brandName: 'Augmentin',
  activeIngredient: 'Amoxicillin (500mg) + Clavulanic Acid (125mg)',
  strength: '625mg',
  dosageForm: 'Oral Tab (Film-coated)',
  manufacturer: 'GLAXOSMITHKLINE PHARMACEUTICALS',
  category: 'Antibiotics',
  prescriptionRequired: true,
  availablePharmaciesCount: 3,
  standardPrice: 201.5,
  packaging: 'Strip of 10 tablets',
  imageUrl: augmentinImg,
};

type AppScreen =
  | 'details'
  | 'generic-sub'
  | 'prescription-review'
  | 'pharmacies'
  | 'cart'
  | 'address'
  | 'prescriptions'
  | 'search'
  | 'home'
  | 'auth';

const PharmaGridAppContent: React.FC = () => {
  const { isAuthenticated, logout } = useAuth();
  // Start on null: unauthenticated visitors see the Login screen ('auth') first
  const [activeScreen, setActiveScreen] = useState<AppScreen | null>(null);
  const [activeSearchQuery, setActiveSearchQuery] = useState<string>('Augmentin');
  const [selectedMedicine, setSelectedMedicine] = useState<MedicineSearchResult | null>(DEFAULT_AUGMENTIN);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loaderMessage, setLoaderMessage] = useState<string>('Synchronizing Clinical Telemetry...');

  // Helper for tab navigation from any Navbar
  const handleTabNavigation = (tab: string) => {
    if (tab === 'home') {
      setActiveScreen('home');
    } else if (tab === 'find') {
      setActiveScreen('search');
    } else if (tab === 'pharmacies') {
      setActiveScreen('pharmacies');
    } else if (tab === 'compare') {
      setActiveScreen('generic-sub');
    } else if (tab === 'prescriptions') {
      setActiveScreen('prescription-review');
    } else if (tab === 'orders' || tab === 'cart') {
      setActiveScreen('cart');
    } else if (tab === 'auth') {
      logout();
      setActiveScreen('auth');
    }
  };

  const handleSignOut = () => {
    logout();
    setActiveScreen('auth');
  };

  const triggerSimulatedLoader = (msg?: string) => {
    setLoaderMessage(msg || 'Validating CDSCO Bio-Equivalence Matrix...');
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 1800);
  };

  // Determine current screen to display
  // When unauthenticated, always show 'auth' (login screen) first
  // When authenticated, show activeScreen (or 'home' if activeScreen was 'auth' or null)
  const resolvedScreen = !isAuthenticated
    ? 'auth'
    : (activeScreen === 'auth' || !activeScreen ? 'home' : activeScreen);

  return (
    <>
      {/* Full-screen professional telemetry loader when active */}
      {isLoading && (
        <PharmaGridLoader
          message={loaderMessage}
          subtext="Establishing verified node connection with CDSCO registry & Indiranagar dispensaries"
          fullScreen={true}
        />
      )}

      {/* Dev / Quality Assurance Screen Switcher Floating Bar */}
      <div
        style={{
          position: 'fixed',
          bottom: 12,
          left: 16,
          right: 16,
          zIndex: 99999,
          background: 'rgba(15, 23, 42, 0.94)',
          backdropFilter: 'blur(10px)',
          color: '#ffffff',
          borderRadius: 24,
          padding: '6px 14px',
          fontSize: 11.5,
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          overflowX: 'auto',
          boxShadow: '0 8px 30px rgba(0,0,0,0.35)',
          border: '1px solid rgba(255,255,255,0.14)',
        }}
      >
        <span style={{ color: '#94a3b8', whiteSpace: 'nowrap', marginRight: 4 }}>Pages:</span>

        <button
          type="button"
          onClick={() => setActiveScreen('generic-sub')}
          style={{
            background: resolvedScreen === 'generic-sub' ? '#056b46' : 'rgba(255,255,255,0.06)',
            color: resolvedScreen === 'generic-sub' ? '#ffffff' : '#cbd5e1',
            border: 'none',
            borderRadius: 14,
            padding: '5px 11px',
            fontSize: 11,
            fontWeight: 700,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          Generic Alternatives
        </button>

        <button
          type="button"
          onClick={() => setActiveScreen('prescription-review')}
          style={{
            background: resolvedScreen === 'prescription-review' ? '#056b46' : 'rgba(255,255,255,0.06)',
            color: resolvedScreen === 'prescription-review' ? '#ffffff' : '#cbd5e1',
            border: 'none',
            borderRadius: 14,
            padding: '5px 11px',
            fontSize: 11,
            fontWeight: 700,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          Prescription Review
        </button>

        <button
          type="button"
          onClick={() => setActiveScreen('cart')}
          style={{
            background: resolvedScreen === 'cart' ? '#056b46' : 'rgba(255,255,255,0.06)',
            color: resolvedScreen === 'cart' ? '#ffffff' : '#cbd5e1',
            border: 'none',
            borderRadius: 14,
            padding: '5px 11px',
            fontSize: 11,
            fontWeight: 700,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          Cart & Reservation
        </button>

        <button
          type="button"
          onClick={() => setActiveScreen('address')}
          style={{
            background: resolvedScreen === 'address' ? '#056b46' : 'rgba(255,255,255,0.06)',
            color: resolvedScreen === 'address' ? '#ffffff' : '#cbd5e1',
            border: 'none',
            borderRadius: 14,
            padding: '5px 11px',
            fontSize: 11,
            fontWeight: 700,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          Delivery Address
        </button>

        <button
          type="button"
          onClick={() => setActiveScreen('pharmacies')}
          style={{
            background: resolvedScreen === 'pharmacies' ? '#056b46' : 'rgba(255,255,255,0.06)',
            color: resolvedScreen === 'pharmacies' ? '#ffffff' : '#cbd5e1',
            border: 'none',
            borderRadius: 14,
            padding: '5px 11px',
            fontSize: 11,
            fontWeight: 700,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          Pharmacies Map
        </button>

        <button
          type="button"
          onClick={() => setActiveScreen('details')}
          style={{
            background: resolvedScreen === 'details' ? '#056b46' : 'rgba(255,255,255,0.06)',
            color: resolvedScreen === 'details' ? '#ffffff' : '#cbd5e1',
            border: 'none',
            borderRadius: 14,
            padding: '5px 11px',
            fontSize: 11,
            fontWeight: 700,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          Medicine Details
        </button>

        <button
          type="button"
          onClick={() => setActiveScreen('prescriptions')}
          style={{
            background: resolvedScreen === 'prescriptions' ? '#056b46' : 'rgba(255,255,255,0.06)',
            color: resolvedScreen === 'prescriptions' ? '#ffffff' : '#cbd5e1',
            border: 'none',
            borderRadius: 14,
            padding: '5px 11px',
            fontSize: 11,
            fontWeight: 700,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          Upload Rx
        </button>

        <button
          type="button"
          onClick={() => setActiveScreen('search')}
          style={{
            background: resolvedScreen === 'search' ? '#056b46' : 'rgba(255,255,255,0.06)',
            color: resolvedScreen === 'search' ? '#ffffff' : '#cbd5e1',
            border: 'none',
            borderRadius: 14,
            padding: '5px 11px',
            fontSize: 11,
            fontWeight: 700,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          Search
        </button>

        <button
          type="button"
          onClick={() => setActiveScreen('home')}
          style={{
            background: resolvedScreen === 'home' ? '#056b46' : 'rgba(255,255,255,0.06)',
            color: resolvedScreen === 'home' ? '#ffffff' : '#cbd5e1',
            border: 'none',
            borderRadius: 14,
            padding: '5px 11px',
            fontSize: 11,
            fontWeight: 700,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          Home
        </button>

        <button
          type="button"
          onClick={() => triggerSimulatedLoader('Synchronizing Batch Telemetry...')}
          style={{
            background: 'linear-gradient(135deg, #0284c7 0%, #059669 100%)',
            color: '#ffffff',
            border: 'none',
            borderRadius: 14,
            padding: '5px 12px',
            fontSize: 11,
            fontWeight: 700,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            marginLeft: 'auto',
          }}
        >
          ⚡ Preview Loader
        </button>
      </div>

      {/* Screen 1: Generic Alternatives / Substitution (Screenshot 1) */}
      {resolvedScreen === 'generic-sub' && (
        <GenericSubstitutionPage
          onNavigateTab={handleTabNavigation}
          onBackToReview={() => setActiveScreen('prescription-review')}
          onProceedToCart={() => setActiveScreen('cart')}
        />
      )}

      {/* Screen 2: Prescription Review (Screenshot 2) */}
      {resolvedScreen === 'prescription-review' && (
        <PrescriptionReviewPage
          onNavigateTab={handleTabNavigation}
          onProceedToCart={() => setActiveScreen('cart')}
          onNavigateToGenericMatch={() => setActiveScreen('generic-sub')}
        />
      )}

      {/* Screen 3: Cart & 15-Min Batch Hold Reservation (Screenshot 4) */}
      {resolvedScreen === 'cart' && (
        <CartReservationPage
          onNavigateTab={handleTabNavigation}
          onContinueShopping={() => setActiveScreen('search')}
          onProceedToAddress={() => setActiveScreen('address')}
        />
      )}

      {/* Screen 4: Delivery Address Selection & Geofence (Screenshot 5) */}
      {resolvedScreen === 'address' && (
        <DeliveryAddressPage
          onNavigateTab={handleTabNavigation}
          onContinueToSlot={() => {
            triggerSimulatedLoader('Reserving Indiranagar Dispatch Slot...');
            setTimeout(() => {
              setActiveScreen('cart');
            }, 1900);
          }}
        />
      )}

      {/* Screen 5: Medicine Details Page */}
      {resolvedScreen === 'details' && (
        <MedicineDetailsPage
          medicine={selectedMedicine}
          onBackToSearch={() => setActiveScreen('search')}
          onNavigateTab={handleTabNavigation}
          onNavigateToPharmacies={() => setActiveScreen('pharmacies')}
          onProceedToCart={() => setActiveScreen('cart')}
        />
      )}

      {/* Screen 6: Nearby Pharmacies Page (Screenshot 3) */}
      {resolvedScreen === 'pharmacies' && (
        <NearbyPharmaciesPage
          onNavigateTab={handleTabNavigation}
          onNavigateToSearch={(q) => {
            if (q) setActiveSearchQuery(q);
            setActiveScreen('search');
          }}
          onProceedToCart={() => setActiveScreen('cart')}
        />
      )}

      {/* Screen 7: Upload Prescription Page */}
      {resolvedScreen === 'prescriptions' && (
        <UploadPrescriptionPage
          onNavigateTab={handleTabNavigation}
          onNavigateToHome={() => setActiveScreen('home')}
          onNavigateToSearch={(q) => {
            if (q) setActiveSearchQuery(q);
            setActiveScreen('search');
          }}
          onNavigateToReview={() => setActiveScreen('prescription-review')}
        />
      )}

      {/* Screen 8: Search Medicines Page */}
      {resolvedScreen === 'search' && (
        <SearchMedicinePage
          initialQuery={activeSearchQuery}
          onSelectMedicine={(med) => {
            setSelectedMedicine(med);
            setActiveScreen('details');
          }}
          onNavigateTab={handleTabNavigation}
        />
      )}

      {/* Screen 9: Home Dashboard */}
      {resolvedScreen === 'home' && (
        <HomePage
          onNavigateToSearch={(q) => {
            if (q) setActiveSearchQuery(q);
            setActiveScreen('search');
          }}
          onNavigateToPrescription={() => setActiveScreen('prescription-review')}
          onNavigateToPharmacies={() => setActiveScreen('pharmacies')}
          onNavigateToAuth={handleSignOut}
          onNavigateTab={handleTabNavigation}
        />
      )}

      {/* Screen 10: Auth / Login */}
      {resolvedScreen === 'auth' && (
        <div className="pharmagrid-auth-page">
          <HeaderLogo />
          <AuthCard onLoginSuccess={() => setActiveScreen('home')} />
          <FeatureCards />
        </div>
      )}
    </>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <PharmaGridAppContent />
    </AuthProvider>
  );
};

export default App;
