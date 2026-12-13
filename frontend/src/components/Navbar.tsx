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
  Award,
  AlertCircle,
  ExternalLink,
  Menu
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PharmaGridLogo } from './PharmaGridLogo';
import {
  getStoredLiveLocation,
  saveAndBroadcastLocation,
  detectPreciseGps,
  detectIpLocationFallback,
} from '../utils/liveLocation';
import { getCartCount } from '../utils/cartStore';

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
  cartCount,
}) => {
  const { user, logout } = useAuth();
  const [liveCartCount, setLiveCartCount] = useState<number>(() =>
    typeof cartCount === 'number' ? cartCount : getCartCount()
  );

  useEffect(() => {
    const syncCart = () => setLiveCartCount(getCartCount());
    setLiveCartCount(typeof cartCount === 'number' && cartCount !== 3 ? cartCount : getCartCount());
    window.addEventListener('pg_cart_updated', syncCart);
    return () => window.removeEventListener('pg_cart_updated', syncCart);
  }, [cartCount]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Live Location States
  const initialLoc = getStoredLiveLocation();
  const [liveCoords, setLiveCoords] = useState<{ lat: number; lng: number } | null>(
    initialLoc.lat != null && initialLoc.lng != null ? { lat: initialLoc.lat, lng: initialLoc.lng } : null
  );
  const [isLiveGpsOn, setIsLiveGpsOn] = useState<boolean>(initialLoc.active);
  const [locationLabel, setLocationLabel] = useState<string>(initialLoc.label);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(initialLoc.accuracy);
  const [locationSource, setLocationSource] = useState<'gps' | 'ip' | 'manual'>(initialLoc.source);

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

  // Auto-detect real location once if no live coordinates are saved yet
  useEffect(() => {
    const stored = getStoredLiveLocation();
    if (stored.active && stored.lat != null && stored.lng != null) {
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        if (navigator.permissions?.query) {
          const perm = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
          if (perm.state === 'granted') {
            const gpsState = await detectPreciseGps();
            if (!cancelled) saveAndBroadcastLocation(gpsState);
            return;
          }
        }
      } catch {
        // Ignore permissions API errors
      }

      const ipState = await detectIpLocationFallback();
      if (!cancelled && ipState) {
        saveAndBroadcastLocation(ipState);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Listen for global live location update events from other pages
  useEffect(() => {
    const handleLocationEvent = (e: any) => {
      if (e.detail) {
        setIsLiveGpsOn(!!e.detail.active);
        if (e.detail.label) setLocationLabel(e.detail.label);
        setGpsAccuracy(e.detail.accuracy ?? null);
        if (e.detail.source) setLocationSource(e.detail.source);
        if (typeof e.detail.lat === 'number' && typeof e.detail.lng === 'number') {
          setLiveCoords({ lat: e.detail.lat, lng: e.detail.lng });
        } else {
          setLiveCoords(null);
        }
      }
    };
    window.addEventListener('pg_live_location_updated', handleLocationEvent);
    return () => window.removeEventListener('pg_live_location_updated', handleLocationEvent);
  }, []);

  const handleTurnOnLiveLocation = async () => {
    setIsLocating(true);
    setGpsError(null);
    try {
      const gpsState = await detectPreciseGps();
      saveAndBroadcastLocation(gpsState);
    } catch (err: any) {
      const ipFallback = await detectIpLocationFallback();
      if (ipFallback) {
        saveAndBroadcastLocation(ipFallback);
      }
      if (err?.code === 1) {
        setGpsError(
          'Precise GPS permission is blocked in your browser (using approximate city location). Allow Location in the browser address bar for street-level GPS.'
        );
      } else {
        setGpsError(
          ipFallback
            ? `GPS unavailable (${err?.message || 'timeout'}), using approximate location: ${ipFallback.label}.`
            : err?.message || 'Unable to detect your location.'
        );
      }
    } finally {
      setIsLocating(false);
    }
  };

  const handleTurnOffLiveLocation = () => {
    setGpsError(null);
    saveAndBroadcastLocation({
      active: false,
      label: 'Set Location',
      lat: null,
      lng: null,
      accuracy: null,
      source: 'manual',
    });
  };

  const handleSelectQuickVicinity = (vicinity: { name: string; lat: number; lng: number }) => {
    setGpsError(null);
    setLocationModalOpen(false);
    saveAndBroadcastLocation({
      active: true,
      label: vicinity.name,
      lat: vicinity.lat,
      lng: vicinity.lng,
      accuracy: 5000,
      source: 'manual',
    });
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

  const displayName = user?.fullName || user?.email?.split('@')[0] || 'Patient User';
  const displayRole = user?.role === 'PHARMACY' ? 'Pharmacy Partner' : user?.role === 'ADMIN' ? 'Administrator' : 'Patient';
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
            <span className="pg-location-text" style={{ fontWeight: isLiveGpsOn ? 700 : 600 }}>
              {locationLabel}
            </span>
            {isLiveGpsOn && <span className="pg-live-tag">LIVE</span>}
            <ChevronDown size={13} color="#64748b" className="pg-location-chevron" />
          </button>

          {/* Cart / Bag Icon */}
          <button
            type="button"
            className="pg-cart-btn"
            title="View reserved medicines & batch hold"
            onClick={() => onTabChange('orders')}
          >
            <ShoppingBag size={18} strokeWidth={2} />
            {liveCartCount > 0 && <span className="pg-cart-badge">{liveCartCount}</span>}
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
              <ChevronDown size={13} color="#64748b" className="pg-profile-chevron" />
            </button>

            {/* Profile Dropdown */}
            {dropdownOpen && (
              <div className="pg-profile-dropdown">
                <div style={{ padding: '8px 12px 6px', borderBottom: '1px solid #f1f5f9', marginBottom: 4 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#0e1e38' }}>{displayName}</div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>
                    {user?.mobileNumber || user?.email || 'Verified Session'}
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

          {/* Mobile Hamburger Menu Button (<= 960px) */}
          <button
            type="button"
            className="pg-mobile-menu-btn"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="pg-mobile-drawer">
          <nav className="pg-mobile-drawer-links">
            {navLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                className={`pg-mobile-nav-item ${currentTab === link.id ? 'active' : ''}`}
                onClick={() => {
                  setMobileMenuOpen(false);
                  onTabChange(link.id);
                }}
              >
                {link.label}
              </button>
            ))}
          </nav>
          <button
            type="button"
            className="pg-mobile-location-row"
            onClick={() => {
              setMobileMenuOpen(false);
              if (onLocationClick) {
                onLocationClick();
              } else {
                setLocationModalOpen(true);
              }
            }}
          >
            <MapPin size={14} color="#056b46" />
            <span>Location: {locationLabel}</span>
            <span className="pg-mobile-location-change">Change</span>
          </button>
        </div>
      )}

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
                    <span style={{ fontSize: 12, color: '#64748b' }}>
                      {user?.email || 'PharmaGrid Member'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Account Attributes Grid */}
              <div className="pg-account-details-grid">
                <div className="pg-account-detail-item">
                  <div className="pg-account-detail-label">Account Email</div>
                  <div className="pg-account-detail-val" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Building size={14} color="#056b46" /> {user?.email || 'Not linked'}
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                    Active Session ID #{user?.id ?? 1}
                  </div>
                </div>

                <div className="pg-account-detail-item">
                  <div className="pg-account-detail-label">Mobile Contact</div>
                  <div className="pg-account-detail-val" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Phone size={14} color="#056b46" /> {user?.mobileNumber || 'Not linked yet'}
                  </div>
                  <div style={{ fontSize: 11, color: user?.mobileNumber ? '#16a34a' : '#64748b', marginTop: 2 }}>
                    {user?.mobileNumber ? '✓ Verified Mobile Contact' : 'Add mobile number at delivery'}
                  </div>
                </div>

                <div className="pg-account-detail-item">
                  <div className="pg-account-detail-label">Live Vicinity Hub</div>
                  <div className="pg-account-detail-val" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Award size={14} color="#0284c7" /> {locationLabel}
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>5.0 km Live Pharmacy Radius</div>
                </div>

                <div className="pg-account-detail-item">
                  <div className="pg-account-detail-label">Batch Hold Orders</div>
                  <div className="pg-account-detail-val" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <ShoppingBag size={14} color="#056b46" /> {liveCartCount} Active Item(s)
                  </div>
                  <div style={{ fontSize: 11, color: '#0284c7', marginTop: 2 }}>Synced with {locationLabel}</div>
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
                          ? locationSource === 'gps'
                            ? `GPS Precision Active${gpsAccuracy ? ` (~${gpsAccuracy}m accuracy)` : ''}`
                            : locationSource === 'ip'
                              ? 'Approximate City Location (IP • ~2.5 km radius)'
                              : 'Selected City Hub Active (5 km radius)'
                          : 'Turn on to detect your real GPS location'}
                      </div>
                    </div>
                  </div>

                  {isLiveGpsOn && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button
                        type="button"
                        className="pg-loc-btn-turnoff"
                        style={{ background: '#f0fdf4', color: '#15803d', borderColor: '#bbf7d0' }}
                        onClick={handleTurnOnLiveLocation}
                        disabled={isLocating}
                      >
                        {isLocating ? 'Updating...' : 'Refresh'}
                      </button>
                      <button
                        type="button"
                        className="pg-loc-btn-turnoff"
                        onClick={handleTurnOffLiveLocation}
                      >
                        Turn Off
                      </button>
                    </div>
                  )}
                </div>

                {gpsError && (
                  <div
                    style={{
                      background: '#fef2f2',
                      border: '1px solid #fecaca',
                      borderRadius: 10,
                      padding: '10px 12px',
                      fontSize: 12,
                      color: '#b91c1c',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 8,
                      fontWeight: 500,
                      marginBottom: 10,
                    }}
                  >
                    <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>{gpsError}</span>
                  </div>
                )}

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
                      flexDirection: 'column',
                      gap: 6,
                      fontWeight: 600,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <CheckCircle2 size={16} color="#16a34a" style={{ flexShrink: 0 }} />
                      <span>Detected Location: {locationLabel}</span>
                    </div>
                    {liveCoords && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          paddingLeft: 24,
                          fontSize: 11.5,
                          color: '#475569',
                          fontWeight: 500,
                        }}
                      >
                        <span>
                          Coordinates: {liveCoords.lat.toFixed(5)}° N, {liveCoords.lng.toFixed(5)}° E
                        </span>
                        <a
                          href={`https://www.google.com/maps?q=${liveCoords.lat},${liveCoords.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            color: '#056b46',
                            fontWeight: 600,
                            textDecoration: 'none',
                          }}
                        >
                          View Map <ExternalLink size={12} />
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Quick Vicinity Selectors */}
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0e1e38', marginBottom: 10 }}>
                Or Select Prescription Vicinity Hub:
              </div>

              <div className="pg-loc-vicinity-grid">
                {[
                  { name: 'Pune, Maharashtra', radius: '5.0 km', lat: 18.5204, lng: 73.8567 },
                  { name: 'Nashik, Maharashtra', radius: '5.0 km', lat: 19.9975, lng: 73.7898 },
                  { name: 'Mumbai, Maharashtra', radius: '5.0 km', lat: 19.0760, lng: 72.8777 },
                  { name: 'Indiranagar, BLR', radius: '5.0 km', lat: 12.9784, lng: 77.6408 },
                ].map((vicinity) => (
                  <div
                    key={vicinity.name}
                    className="pg-loc-pill-choice"
                    onClick={() => handleSelectQuickVicinity(vicinity)}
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
