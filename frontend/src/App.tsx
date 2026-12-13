import React, { useState, useEffect, useCallback } from 'react';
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
import { PharmaGridChatbot } from './components/PharmaGridChatbot';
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

const VALID_SCREENS: AppScreen[] = [
  'home',
  'search',
  'pharmacies',
  'details',
  'generic-sub',
  'prescriptions',
  'prescription-review',
  'cart',
  'address',
  'auth',
];

function parseRouteFromHash(): { screen: AppScreen | null; query?: string } {
  const rawHash = window.location.hash.replace(/^#\/?/, '');
  if (!rawHash) return { screen: null };
  const [pathPart, queryPart] = rawHash.split('?');
  const matched = VALID_SCREENS.includes(pathPart as AppScreen) ? (pathPart as AppScreen) : null;
  let q: string | undefined;
  if (queryPart) {
    const params = new URLSearchParams(queryPart);
    q = params.get('q') || undefined;
  }
  return { screen: matched, query: q };
}

function buildHashUrl(screen: AppScreen, searchQuery?: string): string {
  if (screen === 'search' && searchQuery && searchQuery.trim()) {
    return `#/search?q=${encodeURIComponent(searchQuery.trim())}`;
  }
  return `#/${screen}`;
}

const PharmaGridAppContent: React.FC = () => {
  const { isAuthenticated, logout } = useAuth();
  const initialRoute = parseRouteFromHash();
  const [activeScreen, setActiveScreen] = useState<AppScreen | null>(initialRoute.screen);
  const [activeSearchQuery, setActiveSearchQuery] = useState<string>(initialRoute.query || '');
  const [selectedMedicine, setSelectedMedicine] = useState<MedicineSearchResult | null>(DEFAULT_AUGMENTIN);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loaderMessage, setLoaderMessage] = useState<string>('Synchronizing Clinical Telemetry...');

  const navigateTo = useCallback(
    (screen: AppScreen, options?: { searchQuery?: string; replace?: boolean }) => {
      const nextQuery = options?.searchQuery !== undefined ? options.searchQuery : activeSearchQuery;
      if (options?.searchQuery !== undefined) {
        setActiveSearchQuery(options.searchQuery);
      }
      setActiveScreen(screen);

      const targetHash = buildHashUrl(screen, screen === 'search' ? nextQuery : undefined);
      const stateObj = { screen, searchQuery: nextQuery };
      if (options?.replace) {
        window.history.replaceState(stateObj, '', targetHash);
      } else if (window.location.hash !== targetHash) {
        window.history.pushState(stateObj, '', targetHash);
      }
    },
    [activeSearchQuery]
  );

  // Sync browser Back / Forward buttons with in-app screens
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const stateScreen = event.state?.screen as AppScreen | undefined;
      const stateQuery = event.state?.searchQuery as string | undefined;
      if (stateScreen && VALID_SCREENS.includes(stateScreen)) {
        setActiveScreen(stateScreen);
        if (stateQuery !== undefined) {
          setActiveSearchQuery(stateQuery);
        }
        return;
      }
      const parsed = parseRouteFromHash();
      if (parsed.screen) {
        setActiveScreen(parsed.screen);
        if (parsed.query) setActiveSearchQuery(parsed.query);
      } else {
        setActiveScreen(isAuthenticated ? 'home' : 'auth');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isAuthenticated]);

  // Seed initial history entry so browser Back stays inside the app
  useEffect(() => {
    const currentHash = window.location.hash;
    const defaultScreen: AppScreen = !isAuthenticated
      ? 'auth'
      : activeScreen && activeScreen !== 'auth'
        ? activeScreen
        : 'home';
    if (!currentHash) {
      window.history.replaceState(
        { screen: defaultScreen, searchQuery: activeSearchQuery },
        '',
        buildHashUrl(defaultScreen, activeSearchQuery)
      );
    }
  }, [isAuthenticated, activeScreen, activeSearchQuery]);

  // Helper for tab navigation from any Navbar
  const handleTabNavigation = (tab: string) => {
    if (tab === 'home') {
      navigateTo('home');
    } else if (tab === 'find') {
      navigateTo('search', { searchQuery: '' });
    } else if (tab === 'pharmacies') {
      navigateTo('pharmacies');
    } else if (tab === 'compare') {
      navigateTo('generic-sub');
    } else if (tab === 'prescriptions') {
      navigateTo('prescriptions');
    } else if (tab === 'orders' || tab === 'cart') {
      navigateTo('cart');
    } else if (tab === 'auth') {
      logout();
      navigateTo('auth', { replace: true });
    }
  };

  const handleSignOut = () => {
    logout();
    navigateTo('auth', { replace: true });
  };

  const triggerSimulatedLoader = (msg?: string) => {
    setLoaderMessage(msg || 'Validating CDSCO Bio-Equivalence Matrix...');
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 1800);
  };

  // Determine current screen to display
  // When unauthenticated, show 'auth' unless explicitly navigating screens
  // When authenticated, show activeScreen (or 'home' if activeScreen was 'auth' or null)
  const resolvedScreen = !isAuthenticated
    ? (activeScreen && activeScreen !== 'auth' ? activeScreen : 'auth')
    : (activeScreen === 'auth' || !activeScreen ? 'home' : activeScreen);

  return (
    <>
      {/* Full-screen professional telemetry loader when active */}
      {isLoading && (
        <PharmaGridLoader
          message={loaderMessage}
          subtext="Establishing verified node connection with CDSCO registry & nearby dispensaries"
          fullScreen={true}
        />
      )}


      {/* Screen 1: Generic Alternatives / Substitution (Screenshot 1) */}
      {resolvedScreen === 'generic-sub' && (
        <GenericSubstitutionPage
          onNavigateTab={handleTabNavigation}
          onBackToReview={() => navigateTo('prescription-review')}
          onProceedToCart={() => navigateTo('cart')}
        />
      )}

      {/* Screen 2: Prescription Review (Screenshot 2) */}
      {resolvedScreen === 'prescription-review' && (
        <PrescriptionReviewPage
          onNavigateTab={handleTabNavigation}
          onProceedToCart={() => navigateTo('cart')}
          onNavigateToGenericMatch={() => navigateTo('generic-sub')}
        />
      )}

      {/* Screen 3: Cart & 15-Min Batch Hold Reservation (Screenshot 4) */}
      {resolvedScreen === 'cart' && (
        <CartReservationPage
          onNavigateTab={handleTabNavigation}
          onContinueShopping={() => navigateTo('search')}
          onProceedToAddress={() => navigateTo('address')}
        />
      )}

      {/* Screen 4: Delivery Address Selection & Geofence (Screenshot 5) */}
      {resolvedScreen === 'address' && (
        <DeliveryAddressPage
          onNavigateTab={handleTabNavigation}
          onContinueToSlot={() => {
            triggerSimulatedLoader('Reserving local cold-chain dispatch slot...');
            setTimeout(() => {
              navigateTo('cart');
            }, 1900);
          }}
        />
      )}

      {/* Screen 5: Medicine Details Page */}
      {resolvedScreen === 'details' && (
        <MedicineDetailsPage
          medicine={selectedMedicine}
          onBackToSearch={() => navigateTo('search')}
          onNavigateTab={handleTabNavigation}
          onNavigateToPharmacies={() => navigateTo('pharmacies')}
          onProceedToCart={() => navigateTo('cart')}
        />
      )}

      {/* Screen 6: Nearby Pharmacies Page (Screenshot 3) */}
      {resolvedScreen === 'pharmacies' && (
        <NearbyPharmaciesPage
          onNavigateTab={handleTabNavigation}
          onNavigateToSearch={(q) => {
            navigateTo('search', q ? { searchQuery: q } : undefined);
          }}
          onProceedToCart={() => navigateTo('cart')}
        />
      )}

      {/* Screen 7: Upload Prescription Page */}
      {resolvedScreen === 'prescriptions' && (
        <UploadPrescriptionPage
          onNavigateTab={handleTabNavigation}
          onNavigateToHome={() => navigateTo('home')}
          onNavigateToSearch={(q) => {
            navigateTo('search', q ? { searchQuery: q } : undefined);
          }}
          onNavigateToReview={() => navigateTo('prescription-review')}
        />
      )}

      {/* Screen 8: Search Medicines Page */}
      {resolvedScreen === 'search' && (
        <SearchMedicinePage
          initialQuery={activeSearchQuery}
          onSelectMedicine={(med) => {
            setSelectedMedicine(med);
            navigateTo('details');
          }}
          onNavigateTab={handleTabNavigation}
        />
      )}

      {/* Screen 9: Home Dashboard */}
      {resolvedScreen === 'home' && (
        <HomePage
          onNavigateToSearch={(q) => {
            navigateTo('search', { searchQuery: q || '' });
          }}
          onNavigateToPrescription={() => navigateTo('prescriptions')}
          onNavigateToPharmacies={() => navigateTo('pharmacies')}
          onNavigateToAuth={handleSignOut}
          onNavigateTab={handleTabNavigation}
        />
      )}

      {/* Screen 10: Auth / Login */}
      {resolvedScreen === 'auth' && (
        <div className="pharmagrid-auth-page">
          <HeaderLogo />
          <AuthCard onLoginSuccess={() => navigateTo('home', { replace: true })} />
          <FeatureCards />
        </div>
      )}

      {/* Floating Bottom-Right PharmaGrid AI Chatbot */}
      {resolvedScreen !== 'auth' && (
        <PharmaGridChatbot
          onNavigate={(tab, searchQuery) => {
            if (searchQuery) setActiveSearchQuery(searchQuery);
            handleTabNavigation(tab);
          }}
        />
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
