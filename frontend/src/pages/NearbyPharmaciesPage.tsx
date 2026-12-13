import React, { useState, useEffect, useCallback } from 'react';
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
  Tag,
  Crosshair,
  ExternalLink,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { medicineService } from '../services/medicineService';
import {
  getStoredLiveLocation,
  saveAndBroadcastLocation,
  detectPreciseGps,
  detectIpLocationFallback,
} from '../utils/liveLocation';
import { addToCart, getCartCount } from '../utils/cartStore';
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
  distanceKm?: number;
  operatingHours: string;
  pickupMode: string;
  subtext: string;
  isRecommended?: boolean;
  accentType: 'closest' | 'best-value' | 'low-stock';
  lat?: number;
  lng?: number;
  phone?: string;
}

interface NearbyPharmaciesPageProps {
  onNavigateTab?: (tab: string) => void;
  onNavigateToSearch?: (query?: string) => void;
  onProceedToCart?: () => void;
}

const DEFAULT_COORDS = { lat: 12.9784, lng: 77.6408 };
const SEARCH_RADIUS_KM = 5.0;

const BASELINE_PHARMACY_OPTIONS: PharmacyItem[] = [
  {
    id: 'apollo',
    name: 'Apollo Pharmacy',
    address: '100 Ft Road, HAL 2nd Stage, Indiranagar',
    optionTag: 'OPTION 01 • CLOSEST',
    badgeText: 'Ready in 15m',
    badgeType: 'ready',
    dispensingPrice: 201.5,
    rebateNote: 'Standard MRP rate',
    stockStatus: 'In Stock (High)',
    stockType: 'in-stock',
    distance: '0.4 km away',
    distanceKm: 0.4,
    operatingHours: 'Open until 11:30 PM',
    pickupMode: 'Curbside & Counter',
    subtext: 'Instant reservation for 45 mins',
    accentType: 'closest',
    lat: 12.9784,
    lng: 77.6408,
  },
  {
    id: 'medplus',
    name: 'MedPlus Chemist',
    address: 'CMH Road, Near Metro Pillar 68, Indiranagar',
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
    distanceKm: 0.8,
    operatingHours: 'Open 24x7',
    pickupMode: 'Express Counter Pickup',
    subtext: 'Recommended by Algorithm',
    isRecommended: true,
    accentType: 'best-value',
    lat: 12.9792,
    lng: 77.6442,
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
    distanceKm: 1.4,
    operatingHours: 'Open until 10:00 PM',
    pickupMode: 'In-store Billing',
    subtext: 'Limited quota lock',
    accentType: 'low-stock',
    lat: 12.9716,
    lng: 77.6412,
  },
];

function computeDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const earthRadiusKm = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return Math.round(earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 100) / 100;
}

export const NearbyPharmaciesPage: React.FC<NearbyPharmaciesPageProps> = ({
  onNavigateTab,
  onNavigateToSearch,
  onProceedToCart,
}) => {
  const [cartCount, setCartCount] = useState<number>(() => getCartCount());
  const [selectedPharmacy, setSelectedPharmacy] = useState<PharmacyItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [syncSeconds, setSyncSeconds] = useState<number>(12);

  const initialLoc = getStoredLiveLocation();
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number }>(
    initialLoc.lat != null && initialLoc.lng != null ? { lat: initialLoc.lat, lng: initialLoc.lng } : DEFAULT_COORDS
  );
  const [hasLiveGps, setHasLiveGps] = useState<boolean>(initialLoc.active);
  const [locationLabel, setLocationLabel] = useState<string>(initialLoc.label);
  const [isLoadingStores, setIsLoadingStores] = useState<boolean>(false);
  const [isDetectingGps, setIsDetectingGps] = useState<boolean>(false);
  const [pharmacyList, setPharmacyList] = useState<PharmacyItem[]>(BASELINE_PHARMACY_OPTIONS);
  const [focusedStore, setFocusedStore] = useState<{ lat: number; lng: number; name: string } | null>(null);

  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const fetchNearbyMedicalStores = useCallback(async (lat: number, lng: number, isLive: boolean) => {
    setIsLoadingStores(true);
    try {
      const discovered: PharmacyItem[] = [];

      // 1. Fetch real medical stores within 5 km via OpenStreetMap Overpass API when live GPS is active
      if (isLive) {
        const overpassQuery = `[out:json][timeout:12];(node["amenity"="pharmacy"](around:5000,${lat},${lng});way["amenity"="pharmacy"](around:5000,${lat},${lng}););out center 18;`;
        const overpassRes = await fetch('https://overpass-api.de/api/interpreter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: `data=${encodeURIComponent(overpassQuery)}`,
        });

        if (overpassRes.ok) {
          const json = await overpassRes.json();
          const elements = Array.isArray(json?.elements) ? json.elements : [];
          elements.forEach((el: any, idx: number) => {
            const tags = el?.tags || {};
            const pLat = typeof el.lat === 'number' ? el.lat : el.center?.lat;
            const pLng = typeof el.lon === 'number' ? el.lon : el.center?.lon;
            if (typeof pLat !== 'number' || typeof pLng !== 'number') return;

            const distKm = computeDistanceKm(lat, lng, pLat, pLng);
            if (distKm > SEARCH_RADIUS_KM) return;

            const name = tags.name || tags['name:en'] || `Medical Store #${idx + 1}`;
            const addrParts = [
              tags['addr:housenumber'],
              tags['addr:street'],
              tags['addr:suburb'] || tags['addr:neighbourhood'],
              tags['addr:city'],
            ].filter(Boolean);
            const address =
              addrParts.length > 0
                ? addrParts.join(', ')
                : tags['addr:full'] || `Verified Dispensary • ${distKm.toFixed(2)} km from your GPS`;

            const price = idx === 1 ? 198.0 : 201.5;
            discovered.push({
              id: `osm-${el.id}`,
              name,
              address,
              optionTag: idx === 0 ? 'OPTION 01 • CLOSEST' : idx === 1 ? 'OPTION 02 • BEST VALUE' : `STORE 0${idx + 1}`,
              badgeText: idx === 1 ? 'Save ₹3.50' : idx === 0 ? 'Ready in 15m' : 'Within 5 km',
              badgeType: idx === 1 ? 'save' : 'ready',
              dispensingPrice: price,
              originalPrice: idx === 1 ? 201.5 : undefined,
              isOffer: idx === 1,
              rebateNote: idx === 1 ? 'Automatic retail rebate applied' : 'Live verified medical store',
              stockStatus: 'In Stock',
              stockType: 'in-stock',
              distance: `${distKm.toFixed(2)} km away`,
              distanceKm: distKm,
              operatingHours: tags.opening_hours || 'Open Today',
              pickupMode: 'Counter Pickup & Walk-in',
              subtext: 'Live GPS vicinity match',
              isRecommended: idx === 1,
              accentType: idx === 0 ? 'closest' : idx === 1 ? 'best-value' : 'low-stock',
              lat: pLat,
              lng: pLng,
              phone: tags.phone || tags['contact:phone'],
            });
          });
        }
      }

      // 2. Also include partnered backend pharmacies within 5 km if Overpass returned < 3
      if (discovered.length < 3) {
        try {
          const backendPharmacies = await medicineService.getActivePharmacies();
          backendPharmacies.forEach((bp, idx) => {
            const distKm = computeDistanceKm(lat, lng, bp.latitude, bp.longitude);
            if (distKm <= SEARCH_RADIUS_KM || !isLive) {
              const alreadyListed = discovered.some(
                (d) => d.name.toLowerCase() === bp.pharmacyName.toLowerCase()
              );
              if (!alreadyListed) {
                discovered.push({
                  id: `pg-${bp.id}`,
                  name: bp.pharmacyName,
                  address: [bp.address, bp.city].filter(Boolean).join(', '),
                  optionTag:
                    discovered.length === 0
                      ? 'OPTION 01 • CLOSEST'
                      : discovered.length === 1
                        ? 'OPTION 02 • BEST VALUE'
                        : `OPTION 0${discovered.length + 1}`,
                  badgeText: idx === 1 ? 'Save ₹3.50' : 'Ready in 15m',
                  badgeType: idx === 1 ? 'save' : 'ready',
                  dispensingPrice: idx === 1 ? 198.0 : 201.5,
                  originalPrice: idx === 1 ? 201.5 : undefined,
                  isOffer: idx === 1,
                  rebateNote: idx === 1 ? 'Automatic retail rebate applied' : 'Standard MRP rate',
                  stockStatus: 'In Stock',
                  stockType: 'in-stock',
                  distance: `${distKm.toFixed(2)} km away`,
                  distanceKm: distKm,
                  operatingHours: bp.openingHours || 'Open until 11:00 PM',
                  pickupMode: 'Curbside & Counter',
                  subtext: 'PharmaGrid Partner Network',
                  isRecommended: idx === 1,
                  accentType: discovered.length === 0 ? 'closest' : discovered.length === 1 ? 'best-value' : 'low-stock',
                  lat: bp.latitude,
                  lng: bp.longitude,
                  phone: bp.phoneNumber,
                });
              }
            }
          });
        } catch {
          // Ignore backend error if offline
        }
      }

      discovered.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));

      if (discovered.length > 0) {
        setPharmacyList(discovered.slice(0, 6));
      } else {
        setPharmacyList(BASELINE_PHARMACY_OPTIONS);
      }
      setSyncSeconds(1);
    } catch {
      setPharmacyList(BASELINE_PHARMACY_OPTIONS);
    } finally {
      setIsLoadingStores(false);
    }
  }, []);

  useEffect(() => {
    fetchNearbyMedicalStores(userCoords.lat, userCoords.lng, hasLiveGps);
  }, [userCoords.lat, userCoords.lng, hasLiveGps, fetchNearbyMedicalStores]);

  // Listen to Navbar live location changes
  useEffect(() => {
    const handleLocationEvent = (e: any) => {
      if (e.detail) {
        const active = !!e.detail.active;
        setHasLiveGps(active);
        if (e.detail.label) setLocationLabel(e.detail.label);
        if (typeof e.detail.lat === 'number' && typeof e.detail.lng === 'number') {
          setUserCoords({ lat: e.detail.lat, lng: e.detail.lng });
          setFocusedStore(null);
        } else if (!active) {
          setUserCoords(DEFAULT_COORDS);
          setFocusedStore(null);
        }
      }
    };
    window.addEventListener('pg_live_location_updated', handleLocationEvent);
    return () => window.removeEventListener('pg_live_location_updated', handleLocationEvent);
  }, []);

  const handleDetectMyLocation = async () => {
    setIsDetectingGps(true);
    try {
      const gpsState = await detectPreciseGps();
      saveAndBroadcastLocation(gpsState);
      setHasLiveGps(true);
      setUserCoords({ lat: gpsState.lat!, lng: gpsState.lng! });
      setLocationLabel(gpsState.label);
      setFocusedStore(null);
      showNotification(`Detected ${gpsState.label} — showing medical stores within 5 km`);
    } catch {
      const ipFallback = await detectIpLocationFallback();
      if (ipFallback && ipFallback.lat != null && ipFallback.lng != null) {
        saveAndBroadcastLocation(ipFallback);
        setHasLiveGps(true);
        setUserCoords({ lat: ipFallback.lat, lng: ipFallback.lng });
        setLocationLabel(ipFallback.label);
        setFocusedStore(null);
        showNotification(`Detected approximate location: ${ipFallback.label} (allow GPS for street precision)`);
      } else {
        showNotification('Please allow Location access in your browser to find stores within 5 km.');
      }
    } finally {
      setIsDetectingGps(false);
    }
  };

  const handleSelectPharmacy = (pharmacy: PharmacyItem) => {
    setSelectedPharmacy(pharmacy);
  };

  const handleConfirmReservation = () => {
    if (!selectedPharmacy) return;
    addToCart({
      id: `augmentin-${selectedPharmacy.id}`,
      name: 'Augmentin 625 Duo Tablet',
      brandTag: 'Rx Required',
      details: 'Amoxicillin (500mg) + Clavulanic Acid (125mg) • 10 Tablets per Strip',
      batch: 'Batch Verified • 45-Min Hold',
      price: selectedPharmacy.dispensingPrice,
      pharmacyName: selectedPharmacy.name,
      pharmacyAddress: selectedPharmacy.address,
      distanceText: selectedPharmacy.distance,
    });
    setCartCount(getCartCount());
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

  const mapEmbedUrl = focusedStore
    ? `https://maps.google.com/maps?q=${focusedStore.lat},${focusedStore.lng}&z=16&output=embed`
    : `https://maps.google.com/maps?q=pharmacy+near+${userCoords.lat},${userCoords.lng}&z=14&output=embed`;

  const googleMapsSearchUrl = focusedStore
    ? `https://www.google.com/maps/dir/?api=1&destination=${focusedStore.lat},${focusedStore.lng}`
    : `https://www.google.com/maps/search/pharmacy+medical+store/@${userCoords.lat},${userCoords.lng},14z`;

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
            REAL-TIME DISPENSARY TELEMETRY • 5 KM LIVE RADIUS
          </div>

          <div className="pg-pharmacies-header-row">
            <div>
              <h1 className="pg-pharmacies-title">Nearby Pharmacies & Medical Stores</h1>
              <p className="pg-pharmacies-subtitle">
                Showing verified medical stores within <strong>5.0 km</strong> of{' '}
                <strong>{locationLabel}</strong>
              </p>
            </div>

            <div className="pg-telemetry-status-pills">
              <button
                type="button"
                className="pg-live-detect-btn"
                onClick={handleDetectMyLocation}
                disabled={isDetectingGps}
              >
                <Crosshair size={14} />
                <span>{isDetectingGps ? 'Detecting GPS...' : hasLiveGps ? 'Refresh Live 5km GPS' : 'Use My Live Location (5 km)'}</span>
              </button>

              <div className="pg-status-pill verified">
                <CheckCircle2 size={14} color="#056b46" strokeWidth={2.2} />
                <span>Verified Network</span>
              </div>

              <div
                className="pg-status-pill sync"
                onClick={() => fetchNearbyMedicalStores(userCoords.lat, userCoords.lng, hasLiveGps)}
                style={{ cursor: 'pointer' }}
                title="Click to refresh nearby stores"
              >
                <Clock size={14} strokeWidth={2} />
                <span>{isLoadingStores ? 'Syncing...' : `Live Sync ${syncSeconds}s ago`}</span>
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
                {locationLabel}
              </span>
            </div>

            <div className="pg-med-stat-item">
              <span className="pg-med-stat-label">RADIUS</span>
              <span className="pg-med-stat-val">Within {SEARCH_RADIUS_KM.toFixed(1)} km</span>
            </div>
          </div>
        </div>

        {/* Live Google Map View of Medical Stores within 5 km */}
        <section className="pg-live-map-card" aria-label="Live Google Map of Nearby Pharmacies">
          <div className="pg-live-map-header">
            <div className="pg-live-map-title-group">
              <MapPin size={18} color="#056b46" />
              <div>
                <h2 className="pg-live-map-title">
                  {focusedStore
                    ? `Selected Store: ${focusedStore.name}`
                    : `Live Google Map • Medical Stores within 5 km of ${locationLabel}`}
                </h2>
                <p className="pg-live-map-subtitle">
                  {hasLiveGps
                    ? `Centered at GPS ${userCoords.lat.toFixed(4)}° N, ${userCoords.lng.toFixed(4)}° E • ${pharmacyList.length} stores found nearby`
                    : 'Click "Use My Live Location (5 km)" above to pin medical stores around your current GPS location'}
                </p>
              </div>
            </div>

            <div className="pg-live-map-actions">
              {focusedStore && (
                <button
                  type="button"
                  className="pg-map-reset-btn"
                  onClick={() => setFocusedStore(null)}
                >
                  Show All Nearby
                </button>
              )}
              <a
                href={googleMapsSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pg-open-gmaps-btn"
              >
                {focusedStore ? 'Get Directions' : 'Open in Google Maps'} <ExternalLink size={13} />
              </a>
            </div>
          </div>

          <div className="pg-live-map-frame-wrap">
            <iframe
              title="Nearby Pharmacies Live Google Map"
              src={mapEmbedUrl}
              className="pg-live-map-iframe"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </section>

        {/* Pharmacy Comparison Cards Grid */}
        <div className="pg-pharmacy-grid">
          {pharmacyList.map((item) => (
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

              {/* Action Buttons & Subtext */}
              <div>
                <div className="pg-card-action-pair">
                  <button
                    type="button"
                    className="pg-select-btn"
                    onClick={() => handleSelectPharmacy(item)}
                  >
                    Select Pharmacy <ArrowRight size={16} />
                  </button>

                  {item.lat != null && item.lng != null && (
                    <div className="pg-store-map-links">
                      <button
                        type="button"
                        className="pg-store-pin-btn"
                        onClick={() => {
                          setFocusedStore({ lat: item.lat!, lng: item.lng!, name: item.name });
                          window.scrollTo({ top: 260, behavior: 'smooth' });
                        }}
                      >
                        <MapPin size={13} /> Focus on Map
                      </button>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${item.lat},${item.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pg-store-dir-link"
                      >
                        Directions <ExternalLink size={12} />
                      </a>
                    </div>
                  )}
                </div>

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
                {pharmacyList.length} dispensaries in 5km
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
