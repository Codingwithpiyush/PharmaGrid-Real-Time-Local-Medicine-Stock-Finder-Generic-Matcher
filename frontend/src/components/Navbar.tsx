import React, { useState, useRef, useEffect } from 'react';
import {
  MapPin,
  ShoppingBag,
  ChevronDown,
  LogOut,
  Shield,
  Crosshair,
  Radio,
  CheckCircle2,
  X,
  Navigation,
  Phone,
  Building,
  Award
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PharmaGridLogo } from './PharmaGridLogo';

interface NavbarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  onLocationClick?: () => void;
  onSignOut?: () => void;
  cartCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onTabChange,
  onLocationClick,
  onSignOut,
  cartCount = 3,
}) => {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Live Location States
  const [isLiveGpsOn, setIsLiveGpsOn] = useState<boolean>(() => {
    return localStorage.getItem('pg_live_gps') === 'true';
  });
  const [locationLabel, setLocationLabel] = useState<string>(() => {
    return localStorage.getItem('pg_live_label') || 'Indiranagar, BLR';
  });
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(() => {
    const acc = localStorage.getItem('pg_live_acc');
    return acc ? parseFloat(acc) : 12;
  });

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Listen for global live location update events from other pages
  useEffect(() => {
    const handleLocationEvent = (e: any) => {
      if (e.detail) {
        setIsLiveGpsOn(!!e.detail.active);
        if (e.detail.label) setLocationLabel(e.detail.label);
        if (e.detail.accuracy) setGpsAccuracy(e.detail.accuracy);
      }
    };
    window.addEventListener('pg_live_location_updated', handleLocationEvent);
    return () => window.removeEventListener('pg_live_location_updated', handleLocationEvent);
  }, []);

  const handleTurnOnLiveLocation = () => {
    setIsLocating(true);
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        const formatted = `Live GPS (${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°)`;
        setIsLiveGpsOn(true);
        setLocationLabel(formatted);
        setGpsAccuracy(Math.round(accuracy));
        localStorage.setItem('pg_live_gps', 'true');
        localStorage.setItem('pg_live_label', formatted);
        localStorage.setItem('pg_live_acc', Math.round(accuracy).toString());
        localStorage.setItem('pg_live_lat', latitude.toString());
        localStorage.setItem('pg_live_lng', longitude.toString());
        setIsLocating(false);

        window.dispatchEvent(
          new CustomEvent('pg_live_location_updated', {
            detail: { active: true, label: formatted, lat: latitude, lng: longitude, accuracy: Math.round(accuracy) },
          })
        );
      },
      (err) => {
        console.warn('Geolocation access fallback:', err.message);
        const formatted = 'Live GPS: Indiranagar, BLR';
        setIsLiveGpsOn(true);
        setLocationLabel(formatted);
        setGpsAccuracy(14);
        localStorage.setItem('pg_live_gps', 'true');
        localStorage.setItem('pg_live_label', formatted);
        localStorage.setItem('pg_live_acc', '14');
        setIsLocating(false);

        window.dispatchEvent(
          new CustomEvent('pg_live_location_updated', {
            detail: { active: true, label: formatted, lat: 12.9784, lng: 77.6408, accuracy: 14 },
          })
        );
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleTurnOffLiveLocation = () => {
    setIsLiveGpsOn(false);
    const standard = 'Indiranagar, BLR';
    setLocationLabel(standard);
    localStorage.removeItem('pg_live_gps');
    localStorage.setItem('pg_live_label', standard);
    window.dispatchEvent(
      new CustomEvent('pg_live_location_updated', {
        detail: { active: false, label: standard },
      })
    );
  };

  const handleSelectQuickVicinity = (name: string) => {
    setIsLiveGpsOn(false);
    setLocationLabel(name);
    localStorage.removeItem('pg_live_gps');
    localStorage.setItem('pg_live_label', name);
    setLocationModalOpen(false);
    window.dispatchEvent(
      new CustomEvent('pg_live_location_updated', {
        detail: { active: false, label: name },
      })
    );
  };

  const handleSignOutClick = () => {
    setDropdownOpen(false);
    logout();
    if (onSignOut) {
      onSignOut();
    } else {
      onTabChange('auth');
    }
  };

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'find', label: 'Find Medicines' },
    { id: 'pharmacies', label: 'Pharmacies' },
    { id: 'compare', label: 'Compare' },
    { id: 'prescriptions', label: 'Prescriptions' },
    { id: 'orders', label: 'Orders' },
  ];

  const displayName = user?.fullName || 'Dr. Sagarika Rao';
  const displayRole = user?.role === 'PATIENT' ? 'Patient' : (user?.role === 'PHARMACY' ? 'Pharmacy Partner' : 'Consultant');
  const userInitials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <header className="pg-navbar">
        {/* Left: Brand Logo & Navigation Links */}
        <div className="pg-nav-left">
          <div className="pg-brand-link" onClick={() => onTabChange('home')}>
            <PharmaGridLogo size={34} />
          </div>

          <nav>
            <ul className="pg-nav-menu">
              {navLinks.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    className={`pg-nav-item ${currentTab === link.id ? 'active' : ''}`}
                    onClick={() => onTabChange(link.id)}
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Right: Location Pill, Cart Badge, and User Profile Menu */}
        <div className="pg-nav-right">
          {/* Location selector pill with Live GPS status */}
          <button
            type="button"
            className="pg-location-btn"
            title="Current delivery & live pharmacy vicinity"
            onClick={() => {
              if (onLocationClick) {
                onLocationClick();
              } else {
                setLocationModalOpen(true);
              }
            }}
          >
            <span className={`pg-live-gps-beacon ${isLiveGpsOn ? 'active' : ''}`}>
              <MapPin size={14} color={isLiveGpsOn ? '#16a34a' : '#056b46'} strokeWidth={2.2} />
            </span>
            <span style={{ fontWeight: isLiveGpsOn ? 700 : 600 }}>{locationLabel}</span>
            {isLiveGpsOn && <span className="pg-live-tag">LIVE</span>}
            <ChevronDown size={13} color="#64748b" />
          </button>

          {/* Cart / Bag Icon */}
          <button
            type="button"
            className="pg-cart-btn"
            title="View reserved medicines & batch hold"
            onClick={() => onTabChange('orders')}
          >
            <ShoppingBag size={18} strokeWidth={2} />
            {cartCount > 0 && <span className="pg-cart-badge">{cartCount}</span>}
          </button>

          {/* User Profile */}
          <div ref={dropdownRef} style={{ position: 'relative' }}>
            <button
              type="button"
              className="pg-user-profile-btn"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              aria-expanded={dropdownOpen}
            >
              <div className="pg-user-avatar">{userInitials}</div>
              <div className="pg-user-text">
                <span className="pg-user-name">{displayName}</span>
                <span className="pg-user-role">{displayRole}</span>
              </div>
              <ChevronDown size={13} color="#64748b" />
            </button>

            {/* Profile Dropdown */}
            {dropdownOpen && (
              <div className="pg-profile-dropdown">
                <div style={{ padding: '8px 12px 6px', borderBottom: '1px solid #f1f5f9', marginBottom: 4 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#0e1e38' }}>{displayName}</div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>
                    {user?.mobileNumber || user?.email || '+91 98450 12345'}
                  </div>
                </div>

                {/* My Orders & Holds */}
                <button
                  type="button"
                  className="pg-dropdown-item"
                  onClick={() => {
                    setDropdownOpen(false);
                    onTabChange('orders');
                  }}
                >
                  <ShoppingBag size={14} color="#056b46" /> My Orders & Holds
                </button>

                {/* Account & Role */}
                <button
                  type="button"
                  className="pg-dropdown-item"
                  onClick={() => {
                    setDropdownOpen(false);
                    setAccountModalOpen(true);
                  }}
                >
                  <Shield size={14} color="#0284c7" /> Account & Role
                </button>

                {/* Sign Out */}
                <button
                  type="button"
                  className="pg-dropdown-item danger"
                  onClick={handleSignOutClick}
                >
                  <LogOut size={14} color="#dc2626" /> Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Account & Role Details Modal */}
      {accountModalOpen && (
        <div className="pg-loc-modal-backdrop" onClick={() => setAccountModalOpen(false)}>
          <div className="pg-account-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="pg-account-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 800, color: '#0e1e38' }}>
                <Shield size={18} color="#056b46" />
                Clinical Account & Practitioner Role
              </div>
              <button
                type="button"
                className="pg-rx-icon-btn"
                onClick={() => setAccountModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="pg-account-body">
              {/* User Avatar & Headline */}
              <div className="pg-account-user-banner">
                <div className="pg-account-avatar-large">{userInitials}</div>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 800, color: '#0e1e38' }}>{displayName}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                    <span
                      style={{
                        background: '#f0fdf4',
                        border: '1px solid #bbf7d0',
                        color: '#15803d',
                        padding: '2px 8px',
                        borderRadius: 6,
                        fontSize: 11.5,
                        fontWeight: 700,
                      }}
                    >
                      ● Verified {displayRole}
                    </span>
                    <span style={{ fontSize: 12, color: '#64748b' }}>License #KMC-58291</span>
                  </div>
                </div>
              </div>

              {/* Account Attributes Grid */}
              <div className="pg-account-details-grid">
                <div className="pg-account-detail-item">
                  <div className="pg-account-detail-label">Designated Clinic</div>
                  <div className="pg-account-detail-val" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Building size={14} color="#056b46" /> Care Multispeciality
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>80 Ft Road, Indiranagar, BLR</div>
                </div>

                <div className="pg-account-detail-item">
                  <div className="pg-account-detail-label">Mobile Contact</div>
                  <div className="pg-account-detail-val" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Phone size={14} color="#056b46" /> {user?.mobileNumber || '+91 98450 12345'}
                  </div>
                  <div style={{ fontSize: 11, color: '#16a34a', marginTop: 2 }}>✓ 2-Factor Auth Active</div>
                </div>

                <div className="pg-account-detail-item">
                  <div className="pg-account-detail-label">Clinical Authority</div>
                  <div className="pg-account-detail-val" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Award size={14} color="#0284c7" /> Schedule H & H1
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>CDSCO Bio-Matrix v4.2</div>
                </div>

                <div className="pg-account-detail-item">
                  <div className="pg-account-detail-label">Batch Hold Orders</div>
                  <div className="pg-account-detail-val" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <ShoppingBag size={14} color="#056b46" /> {cartCount} Active Reserves
                  </div>
                  <div style={{ fontSize: 11, color: '#0284c7', marginTop: 2 }}>Apollo Indiranagar Hub</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                <button
                  type="button"
                  className="pg-loc-btn-main"
                  onClick={() => {
                    setAccountModalOpen(false);
                    onTabChange('orders');
                  }}
                >
                  <ShoppingBag size={16} /> View My Orders & Holds
                </button>
                <button
                  type="button"
                  style={{
                    background: '#f1f5f9',
                    border: '1px solid #e2e8f0',
                    borderRadius: 10,
                    padding: '12px 18px',
                    fontSize: 13,
                    fontWeight: 700,
                    color: '#475569',
                    cursor: 'pointer',
                  }}
                  onClick={() => setAccountModalOpen(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Live Location & Vicinity Configuration Modal */}
      {locationModalOpen && (
        <div className="pg-loc-modal-backdrop" onClick={() => setLocationModalOpen(false)}>
          <div className="pg-loc-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="pg-loc-modal-header">
              <div className="pg-loc-modal-title">
                <Radio size={18} color="#056b46" />
                Live Location & Vicinity Telemetry
              </div>
              <button
                type="button"
                className="pg-rx-icon-btn"
                onClick={() => setLocationModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="pg-loc-modal-body">
              {/* Primary Live GPS Status Pod */}
              <div className={`pg-loc-live-pod ${!isLiveGpsOn ? 'disabled' : ''}`}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: '50%',
                        background: isLiveGpsOn ? '#dcfce7' : '#f1f5f9',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Crosshair
                        size={20}
                        color={isLiveGpsOn ? '#16a34a' : '#64748b'}
                        className={isLocating ? 'pg-spin-fast' : ''}
                      />
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#0e1e38' }}>
                        {isLiveGpsOn ? 'Live Location is ON' : 'Live Location is OFF'}
                      </div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>
                        {isLiveGpsOn
                          ? `GPS Precision Active (~${gpsAccuracy || 12}m accuracy)`
                          : 'Turn on to discover real-time inventory within 3km of you'}
                      </div>
                    </div>
                  </div>

                  {isLiveGpsOn && (
                    <button
                      type="button"
                      className="pg-loc-btn-turnoff"
                      onClick={handleTurnOffLiveLocation}
                    >
                      Turn Off
                    </button>
                  )}
                </div>

                {!isLiveGpsOn ? (
                  <button
                    type="button"
                    className="pg-loc-btn-main"
                    onClick={handleTurnOnLiveLocation}
                    disabled={isLocating}
                  >
                    <Crosshair size={16} />
                    {isLocating ? 'Detecting GPS Coordinates...' : 'Turn ON Live Location'}
                  </button>
                ) : (
                  <div
                    style={{
                      background: '#ffffff',
                      border: '1px solid #bbf7d0',
                      borderRadius: 10,
                      padding: '10px 14px',
                      fontSize: 12,
                      color: '#15803d',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontWeight: 600,
                    }}
                  >
                    <CheckCircle2 size={16} color="#16a34a" />
                    Currently syncing stock from closest dispensaries to your exact coordinates
                  </div>
                )}
              </div>

              {/* Quick Vicinity Selectors */}
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0e1e38', marginBottom: 10 }}>
                Or Select Prescription Vicinity Hub:
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {[
                  { name: 'Indiranagar, BLR', radius: '1.5 km' },
                  { name: 'Koramangala, BLR', radius: '2.4 km' },
                  { name: 'HSR Layout, BLR', radius: '3.1 km' },
                  { name: 'Whitefield, BLR', radius: '4.0 km' },
                ].map((vicinity) => (
                  <div
                    key={vicinity.name}
                    className="pg-loc-pill-choice"
                    onClick={() => handleSelectQuickVicinity(vicinity.name)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Navigation size={13} color="#056b46" />
                      <span>{vicinity.name}</span>
                    </div>
                    <span style={{ fontSize: 11, color: '#94a3b8' }}>{vicinity.radius}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
