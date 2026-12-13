import React, { useState } from 'react';
import { Navbar } from '../components/Navbar';
import { HomeHero } from '../components/HomeHero';
import { QuickActionCards } from '../components/QuickActionCards';
import { TrustMetricsBanner } from '../components/TrustMetricsBanner';
import { PopularCategories } from '../components/PopularCategories';
import { AvailableNearYou } from '../components/AvailableNearYou';
import { FastTrackBanner } from '../components/FastTrackBanner';
import { Footer } from '../components/Footer';
import { addToCart, getCartCount } from '../utils/cartStore';
import '../styles/home.css';

interface HomePageProps {
  onNavigateToAuth?: () => void;
  onNavigateToSearch?: (query?: string) => void;
  onNavigateToPrescription?: () => void;
  onNavigateToPharmacies?: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigateToAuth,
  onNavigateToSearch,
  onNavigateToPrescription,
  onNavigateToPharmacies,
  onNavigateTab,
}) => {
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [cartCount, setCartCount] = useState<number>(() => getCartCount());
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const handleHeroSearch = (query: string) => {
    if (onNavigateToSearch) {
      onNavigateToSearch(query);
      return;
    }
    setSearchQuery(query);
    // Scroll smoothly to the medicines section
    const section = document.getElementById('availableNearYouSection');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCategorySelect = (categoryName: string) => {
    setSelectedCategory((prev) => (prev === categoryName ? null : categoryName));
    const section = document.getElementById('availableNearYouSection');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleActionClick = (actionId: string) => {
    if (actionId === 'search') {
      if (onNavigateToSearch) {
        onNavigateToSearch('Paracetamol');
      } else {
        const input = document.getElementById('heroSearchInput');
        if (input) {
          input.focus();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    } else if (actionId === 'prescription') {
      if (onNavigateToPrescription) {
        onNavigateToPrescription();
      } else {
        showNotification('Prescription OCR scan: Please select a valid doctor prescription PDF or JPEG to match.');
      }
    } else if (actionId === 'pharmacy') {
      if (onNavigateToPharmacies) {
        onNavigateToPharmacies();
      } else {
        showNotification('Connecting to nearby pharmacies within 5 km of your live location...');
      }
    }
  };

  const handleReserve = (medicine: any) => {
    const parsedPrice = parseFloat(String(medicine?.price ?? '').replace(/[^0-9.]/g, '')) || 45;
    addToCart({
      id: medicine.id,
      name: medicine.name,
      brandTag: (medicine.prescriptionRequired || medicine.rx) ? 'Rx Verified' : 'OTC Verified',
      details: `${medicine.subtitle || medicine.activeIngredient || medicine.category || 'Standard Pack'}`,
      batch: `Exp Verified • 5 km Hub`,
      price: parsedPrice,
      pharmacyName: medicine.closestPharmacy || 'Nearby Pharmacy',
      distanceText: medicine.distance || 'within 5 km',
    });
    setCartCount(getCartCount());
    showNotification(`Added 1 pack of ${medicine.name} to your cart.`);
  };

  return (
    <div className="pg-home-page">
      {/* Toast Notification */}
      {notification && (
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
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.2)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            animation: 'fadeIn 0.2s ease',
          }}
        >
          <span style={{ color: '#34d399', fontSize: 16 }}>●</span>
          {notification}
        </div>
      )}

      {/* Navigation Bar */}
      <Navbar
        currentTab={currentTab}
        onSignOut={onNavigateToAuth}
        onTabChange={(tab) => {
          setCurrentTab(tab);
          if (onNavigateTab) {
            onNavigateTab(tab);
            return;
          }
          if (tab === 'home') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else if (tab === 'find') {
            if (onNavigateToSearch) {
              onNavigateToSearch('');
            }
          } else if (tab === 'prescriptions') {
            if (onNavigateToPrescription) {
              onNavigateToPrescription();
            }
          } else if (tab === 'pharmacies') {
            if (onNavigateToPharmacies) {
              onNavigateToPharmacies();
            }
          }
        }}
        cartCount={cartCount}
      />

      {/* Main Content Area */}
      <main className="pg-main-container">
        {/* Hero Section with Unified Search */}
        <HomeHero
          onSearchResults={(_results, query) => handleHeroSearch(query)}
        />

        {/* 3 Quick Action Cards */}
        <QuickActionCards
          onSearchClick={() => handleActionClick('search')}
          onUploadClick={() => handleActionClick('prescription')}
          onPharmaciesClick={() => handleActionClick('pharmacy')}
        />

        {/* Institutional Trust & Compliance Metrics Banner */}
        <TrustMetricsBanner />

        {/* Therapeutic Categories Grid (6 Cards) */}
        <PopularCategories
          onSelectCategory={handleCategorySelect}
          selectedCategory={selectedCategory}
        />

        {/* Live Medicines Available Near You (Cards + Real Backend Integration) */}
        <div id="availableNearYouSection">
          <AvailableNearYou
            searchQuery={searchQuery}
            categoryFilter={selectedCategory}
            onClearCategory={() => setSelectedCategory(null)}
            onReserveMedicine={handleReserve}
          />
        </div>

        {/* Fast-Track Reserve Banner */}
        <FastTrackBanner
          onRequestMedicine={() => {
            showNotification('Formulation Request lodged with regional PharmaGrid network dispatch.');
          }}
          onContactSupport={() => {
            showNotification('Support hotline: +91 80 4000 8900 (Mon-Sun 24/7 Priority Emergency Desk).');
          }}
        />
      </main>

      {/* Institutional Footer */}
      <Footer
        onLinkClick={(linkId) => {
          showNotification(`PharmaGrid Info: ${linkId.replace('-', ' ').toUpperCase()} section.`);
        }}
      />
    </div>
  );
};
export default HomePage;
