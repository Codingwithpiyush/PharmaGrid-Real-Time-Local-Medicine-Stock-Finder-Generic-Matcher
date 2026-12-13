import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  MapPin,
  Phone,
  Plus,
  ArrowRight,
  ShieldCheck,
  Snowflake,
  QrCode,
  Crosshair,
  Info,
  ShoppingBag,
  Clock
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import {
  getStoredLiveLocation,
  saveAndBroadcastLocation,
  detectPreciseGps,
  detectIpLocationFallback,
  reverseGeocodeDetailed,
  type LiveLocationState,
} from '../utils/liveLocation';
import {
  getCartItems,
  clearCart,
  getSavedAddressesStorageKey,
  type CartItem,
} from '../utils/cartStore';
import '../styles/checkoutFlow.css';

interface AddressItem {
  id: string;
  type: string;
  isDefault?: boolean;
  tag: string;
  name: string;
  addressText: string;
  phone: string;
  house?: string;
  street?: string;
  pincode?: string;
  city?: string;
}

interface DeliveryAddressPageProps {
  onNavigateTab?: (tab: string) => void;
  onContinueToSlot?: () => void;
}

function extractTenDigitMobile(raw?: string | null): string {
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) {
    return digits.slice(2, 12);
  }
  return digits.slice(0, 10);
}

export const DeliveryAddressPage: React.FC<DeliveryAddressPageProps> = ({
  onNavigateTab,
  onContinueToSlot,
}) => {
  const { user } = useAuth();
  const storageKey = getSavedAddressesStorageKey(user?.id || user?.email || user?.mobileNumber);

  const [liveLoc, setLiveLoc] = useState<LiveLocationState>(() => getStoredLiveLocation());
  const [cartItems, setCartItems] = useState<CartItem[]>(() => getCartItems());
  const [selectedSlot, setSelectedSlot] = useState<string>('Express (30–45 mins)');
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderId: string;
    name: string;
    phone: string;
    address: string;
    slot: string;
    total: number;
    itemCount: number;
  } | null>(null);

  const [addresses, setAddresses] = useState<AddressItem[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore parse errors
    }
    return [];
  });

  const [selectedAddressId, setSelectedAddressId] = useState<string>(() => {
    const def = addresses.find((a) => a.isDefault) || addresses[0];
    return def?.id || '';
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormExpanded, setIsFormExpanded] = useState<boolean>(() => addresses.length === 0);
  const [classification, setClassification] = useState<string>('Residence');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const initialCityGuess =
    liveLoc.label && liveLoc.label !== 'Detecting location...'
      ? liveLoc.label.split(',')[0].trim()
      : '';

  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    mobile: extractTenDigitMobile(user?.mobileNumber),
    house: '',
    street: '',
    pincode: '',
    city: initialCityGuess,
  });

  const [isDetectingLocation, setIsDetectingLocation] = useState<boolean>(false);

  // Sync user profile fields if auth loads asynchronously
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      fullName: prev.fullName || user?.fullName || '',
      mobile: prev.mobile || extractTenDigitMobile(user?.mobileNumber),
    }));
  }, [user?.fullName, user?.mobileNumber]);

  // Reload saved addresses when authenticated user changes
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      const parsed: AddressItem[] = saved ? JSON.parse(saved) : [];
      if (Array.isArray(parsed)) {
        setAddresses(parsed);
        if (parsed.length > 0) {
          setSelectedAddressId((prev) => (parsed.some((a) => a.id === prev) ? prev : parsed[0].id));
          setIsFormExpanded(false);
        } else {
          setSelectedAddressId('');
          setIsFormExpanded(true);
        }
      }
    } catch {
      // Ignore
    }
  }, [storageKey]);

  // Persist saved addresses to localStorage
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(addresses));
  }, [addresses, storageKey]);

  // Listen to live location updates
  useEffect(() => {
    const onLocUpdate = (e: any) => {
      if (e.detail) {
        setLiveLoc(e.detail);
        const cityPart = e.detail.label?.split(',')[0]?.trim();
        if (cityPart && cityPart !== 'Detecting location...') {
          setFormData((prev) => ({ ...prev, city: prev.city || cityPart }));
        }
      }
    };
    window.addEventListener('pg_live_location_updated', onLocUpdate);
    return () => window.removeEventListener('pg_live_location_updated', onLocUpdate);
  }, []);

  // Listen to real cart updates
  useEffect(() => {
    const onCartUpdate = (e: any) => {
      if (e.detail?.items) {
        setCartItems(e.detail.items);
      } else {
        setCartItems(getCartItems());
      }
    };
    window.addEventListener('pg_cart_updated', onCartUpdate);
    return () => window.removeEventListener('pg_cart_updated', onCartUpdate);
  }, []);

  // Auto-fill city & pincode from live coordinates once if empty
  useEffect(() => {
    if (liveLoc.lat != null && liveLoc.lng != null && (!formData.pincode || !formData.city)) {
      let cancelled = false;
      reverseGeocodeDetailed(liveLoc.lat, liveLoc.lng).then((details) => {
        if (cancelled) return;
        setFormData((prev) => ({
          ...prev,
          street: prev.street || details.street,
          pincode: prev.pincode || details.pincode,
          city: prev.city || details.city,
        }));
      });
      return () => {
        cancelled = true;
      };
    }
  }, [liveLoc.lat, liveLoc.lng]);

  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleDetectCurrentLocation = async () => {
    setIsDetectingLocation(true);
    try {
      const gpsState = await detectPreciseGps();
      saveAndBroadcastLocation(gpsState);
      setLiveLoc(gpsState);
      if (gpsState.lat != null && gpsState.lng != null) {
        const details = await reverseGeocodeDetailed(gpsState.lat, gpsState.lng);
        setFormData((prev) => ({
          ...prev,
          house: prev.house || details.house,
          street: details.street || prev.street,
          pincode: details.pincode || prev.pincode,
          city: details.city || gpsState.label.split(',')[0].trim(),
        }));
        showNotification(
          `Live GPS pinned: ${details.label}${details.pincode ? ` (${details.pincode})` : ''} (±${gpsState.accuracy ?? 50}m)`
        );
      }
    } catch {
      const ipFallback = await detectIpLocationFallback();
      if (ipFallback && ipFallback.lat != null && ipFallback.lng != null) {
        saveAndBroadcastLocation(ipFallback);
        setLiveLoc(ipFallback);
        const details = await reverseGeocodeDetailed(ipFallback.lat, ipFallback.lng);
        setFormData((prev) => ({
          ...prev,
          street: prev.street || details.street,
          pincode: details.pincode || prev.pincode,
          city: details.city || ipFallback.label.split(',')[0].trim(),
        }));
        showNotification(`Approximate location filled: ${ipFallback.label}. Allow GPS for street precision.`);
      } else {
        showNotification('Unable to detect location. Please allow Location access in your browser.');
      }
    } finally {
      setIsDetectingLocation(false);
    }
  };

  const handleSaveNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = formData.fullName.trim();
    const cleanMobile = formData.mobile.replace(/\D/g, '');
    if (!cleanName) {
      showNotification('Please enter recipient Full Name.');
      return;
    }
    if (cleanMobile.length < 10) {
      showNotification('Please enter a valid 10-digit Mobile Number for delivery OTP.');
      return;
    }
    if (!formData.house.trim() || !formData.street.trim() || !formData.city.trim()) {
      showNotification('Please enter house/flat, street/area, and city details.');
      return;
    }

    const formattedPhone = `+91 ${cleanMobile.slice(0, 5)} ${cleanMobile.slice(5, 10)}`;
    const fullAddressText = `${formData.house.trim()}, ${formData.street.trim()}, ${formData.city.trim()}${
      formData.pincode.trim() ? ` - ${formData.pincode.trim()}` : ''
    }`;

    if (editingId) {
      setAddresses((prev) =>
        prev.map((a) =>
          a.id === editingId
            ? {
                ...a,
                type: classification,
                name: cleanName,
                addressText: fullAddressText,
                phone: formattedPhone,
                house: formData.house.trim(),
                street: formData.street.trim(),
                pincode: formData.pincode.trim(),
                city: formData.city.trim(),
              }
            : a
        )
      );
      setSelectedAddressId(editingId);
      setEditingId(null);
      setIsFormExpanded(false);
      showNotification('Delivery address updated.');
      return;
    }

    const newAddr: AddressItem = {
      id: `addr-${Date.now()}`,
      type: classification,
      isDefault: addresses.length === 0,
      tag: classification === 'Clinic / Lab' || classification === 'Hospital Ward' ? 'Priority Clinical Dispatch' : 'Standard Dispatch',
      name: cleanName,
      addressText: fullAddressText,
      phone: formattedPhone,
      house: formData.house.trim(),
      street: formData.street.trim(),
      pincode: formData.pincode.trim(),
      city: formData.city.trim(),
    };
    setAddresses((prev) => [...prev, newAddr]);
    setSelectedAddressId(newAddr.id);
    setIsFormExpanded(false);
    showNotification('Delivery address saved and selected.');
  };

  const handleEditAddress = (addr: AddressItem) => {
    setEditingId(addr.id);
    setClassification(addr.type);
    setFormData({
      fullName: addr.name,
      mobile: extractTenDigitMobile(addr.phone),
      house: addr.house || addr.addressText.split(',')[0]?.trim() || '',
      street: addr.street || addr.addressText.split(',').slice(1, -1).join(',').trim() || '',
      pincode: addr.pincode || '',
      city: addr.city || initialCityGuess,
    });
    setIsFormExpanded(true);
  };

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) || addresses[0] || null;
  const activeCityLabel =
    selectedAddress?.city ||
    formData.city ||
    (liveLoc.label && liveLoc.label !== 'Detecting location...' ? liveLoc.label : 'Your Area');

  const subtotal = cartItems.reduce((sum, it) => sum + it.price * it.quantity, 0);
  const deliveryCharge = cartItems.length === 0 ? 0 : subtotal >= 200 ? 0 : 25;
  const totalAmount = subtotal + deliveryCharge;
  const totalUnits = cartItems.reduce((sum, it) => sum + it.quantity, 0);

  const mapEmbedUrl = selectedAddress
    ? `https://maps.google.com/maps?q=${encodeURIComponent(selectedAddress.addressText)}&z=15&output=embed`
    : liveLoc.lat != null && liveLoc.lng != null
      ? `https://maps.google.com/maps?q=${liveLoc.lat},${liveLoc.lng}&z=15&output=embed`
      : `https://maps.google.com/maps?q=${encodeURIComponent(activeCityLabel)}&z=13&output=embed`;

  const handleConfirmDispatch = () => {
    if (cartItems.length === 0) {
      showNotification('Your cart is empty. Add medicines before confirming dispatch.');
      return;
    }

    let finalName = selectedAddress?.name || formData.fullName.trim();
    let finalPhone = selectedAddress?.phone || '';
    let finalAddressText = selectedAddress?.addressText || '';

    if (!selectedAddress) {
      const cleanMobile = formData.mobile.replace(/\D/g, '');
      if (!finalName || cleanMobile.length < 10 || !formData.house.trim() || !formData.street.trim() || !formData.city.trim()) {
        setIsFormExpanded(true);
        showNotification('Please complete and save your delivery address & 10-digit mobile number.');
        return;
      }
      finalPhone = `+91 ${cleanMobile.slice(0, 5)} ${cleanMobile.slice(5, 10)}`;
      finalAddressText = `${formData.house.trim()}, ${formData.street.trim()}, ${formData.city.trim()}${
        formData.pincode.trim() ? ` - ${formData.pincode.trim()}` : ''
      }`;
      const autoSaved: AddressItem = {
        id: `addr-${Date.now()}`,
        type: classification,
        isDefault: true,
        tag: 'Standard Dispatch',
        name: finalName,
        addressText: finalAddressText,
        phone: finalPhone,
        house: formData.house.trim(),
        street: formData.street.trim(),
        pincode: formData.pincode.trim(),
        city: formData.city.trim(),
      };
      setAddresses([autoSaved]);
      setSelectedAddressId(autoSaved.id);
      setIsFormExpanded(false);
    }

    const orderNum = `PG-${Math.floor(10000 + Math.random() * 90000)}`;
    setConfirmedOrder({
      orderId: orderNum,
      name: finalName,
      phone: finalPhone,
      address: finalAddressText,
      slot: selectedSlot,
      total: totalAmount,
      itemCount: totalUnits,
    });
    clearCart();
    showNotification(`Order #${orderNum} confirmed for ${selectedSlot}!`);
    if (onContinueToSlot) {
      // Allow callback if parent wants to handle telemetry, without losing confirmation banner
    }
  };

  return (
    <div className="pg-flow-page">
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

      <Navbar
        currentTab="orders"
        onTabChange={(tab) => {
          if (onNavigateTab) onNavigateTab(tab);
        }}
        cartCount={totalUnits}
      />

      <main className="pg-flow-main">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', color: '#056b46', textTransform: 'uppercase', marginBottom: 4 }}>
              <span style={{ width: 18, height: 18, borderRadius: '50%', background: '#056b46', color: '#ffffff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 800 }}>
                2
              </span>
              <span>FULFILLMENT LOGISTICS • LIVE CHECKOUT</span>
            </div>
            <h1 className="pg-flow-title" style={{ margin: 0 }}>Select Delivery Address</h1>
            <p className="pg-flow-subtitle" style={{ margin: '4px 0 0' }}>
              Delivering to <strong>{user?.fullName || 'your account'}</strong> • {activeCityLabel}
            </p>
          </div>

          <div
            style={{
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              color: '#166534',
              padding: '6px 14px',
              borderRadius: '9999px',
              fontSize: 12,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#16a34a', display: 'inline-block' }} />
            Zone Logistics: {activeCityLabel} Active <CheckCircle2 size={13} color="#16a34a" />
          </div>
        </div>

        {/* Confirmed Order Banner */}
        {confirmedOrder && (
          <div
            style={{
              background: '#ecfdf5',
              border: '1.5px solid #16a34a',
              borderRadius: 16,
              padding: '20px 24px',
              marginBottom: 24,
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: 16,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#15803d', fontWeight: 800, fontSize: 16 }}>
                <CheckCircle2 size={20} color="#16a34a" />
                Order Confirmed • #{confirmedOrder.orderId}
              </div>
              <p style={{ margin: '6px 0 8px', color: '#0e1e38', fontSize: 13.5 }}>
                Dispatching <strong>{confirmedOrder.itemCount} item(s)</strong> (Total{' '}
                <strong>₹{confirmedOrder.total.toFixed(2)}</strong>) via{' '}
                <strong>{confirmedOrder.slot}</strong>.
              </p>
              <div style={{ fontSize: 12.5, color: '#334155', lineHeight: 1.5 }}>
                <strong>Recipient:</strong> {confirmedOrder.name} ({confirmedOrder.phone})<br />
                <strong>Delivery Address:</strong> {confirmedOrder.address}
              </div>
            </div>
            <button
              type="button"
              className="pg-btn-choose-generic"
              style={{ width: 'auto', padding: '10px 18px' }}
              onClick={() => onNavigateTab && onNavigateTab('home')}
            >
              Back to Home <ArrowRight size={15} />
            </button>
          </div>
        )}

        {/* 2-Column Address Grid */}
        <div className="pg-address-grid">
          {/* Left Column: Saved Addresses & Add Form */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#0e1e38', display: 'flex', alignItems: 'center', gap: 8 }}>
                <MapPin size={16} color="#056b46" />
                <span>Saved Locations</span>
              </div>
              <span style={{ fontSize: 12, color: '#64748b' }}>
                {addresses.length === 0 ? 'No saved address yet' : `${addresses.length} saved address(es)`}
              </span>
            </div>

            {addresses.map((addr) => (
              <div
                key={addr.id}
                className={`pg-address-card ${selectedAddressId === addr.id ? 'selected' : ''}`}
                onClick={() => setSelectedAddressId(addr.id)}
              >
                <div className="pg-address-top-line">
                  <div className="pg-address-type-tag">
                    <span
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: '50%',
                        border: '2px solid #056b46',
                        background: selectedAddressId === addr.id ? '#056b46' : '#ffffff',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#ffffff',
                        fontSize: 11,
                      }}
                    >
                      {selectedAddressId === addr.id && '✓'}
                    </span>
                    <span>{addr.type}</span>
                    {addr.isDefault && (
                      <span style={{ background: '#dcfce7', color: '#15803d', fontSize: 10, fontWeight: 800, padding: '2px 6px', borderRadius: 4 }}>
                        DEFAULT
                      </span>
                    )}
                    <span style={{ background: '#f1f5f9', color: '#475569', fontSize: 10.5, fontWeight: 600, padding: '2px 8px', borderRadius: 4 }}>
                      {addr.tag}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: 10, fontSize: 12, fontWeight: 600 }}>
                    {selectedAddressId !== addr.id && (
                      <span style={{ color: '#056b46', cursor: 'pointer' }}>Select This Address</span>
                    )}
                    <span
                      style={{ color: '#64748b', cursor: 'pointer' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditAddress(addr);
                      }}
                    >
                      Edit
                    </span>
                    <span
                      style={{ color: '#dc2626', cursor: 'pointer' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setAddresses((p) => {
                          const next = p.filter((x) => x.id !== addr.id);
                          if (selectedAddressId === addr.id) {
                            setSelectedAddressId(next[0]?.id || '');
                          }
                          if (next.length === 0) setIsFormExpanded(true);
                          return next;
                        });
                      }}
                    >
                      Delete
                    </span>
                  </div>
                </div>

                <div className="pg-address-user-name">{addr.name}</div>
                <div className="pg-address-full-text">{addr.addressText}</div>
                <div className="pg-address-phone">
                  <Phone size={13} color="#056b46" /> {addr.phone}
                </div>
              </div>
            ))}

            {/* Add / Edit Address Card */}
            <div className="pg-add-address-card">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  marginBottom: isFormExpanded ? 16 : 0,
                }}
                onClick={() => {
                  if (isFormExpanded) setEditingId(null);
                  setIsFormExpanded(!isFormExpanded);
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 8, background: '#f0fdf4', color: '#056b46', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Plus size={18} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#0e1e38' }}>
                      {editingId ? 'Edit Delivery Address' : 'Add New Address'}
                    </h3>
                    <div style={{ fontSize: 12, color: '#64748b' }}>
                      Auto-fill from your live GPS or enter delivery details
                    </div>
                  </div>
                </div>

                <span style={{ fontSize: 12, fontWeight: 700, color: '#056b46' }}>
                  {isFormExpanded ? 'Collapse ⌃' : 'Expand Form ⌄'}
                </span>
              </div>

              {isFormExpanded && (
                <form onSubmit={handleSaveNewAddress}>
                  {/* Quick Detection Banner */}
                  <div
                    style={{
                      background: '#eff6ff',
                      border: '1px solid #bfdbfe',
                      borderRadius: 12,
                      padding: '12px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      flexWrap: 'wrap',
                      marginBottom: 18,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Crosshair size={18} color="#2563eb" />
                      <div>
                        <div style={{ fontSize: 12.5, fontWeight: 700, color: '#1e3a8a' }}>
                          Live GPS Auto-Fill
                        </div>
                        <div style={{ fontSize: 11.5, color: '#475569' }}>
                          Detect your real street, pincode, and city automatically
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      style={{
                        background: isDetectingLocation ? '#f0fdf4' : '#ffffff',
                        border: '1px solid #bfdbfe',
                        borderRadius: 8,
                        padding: '6px 12px',
                        fontSize: 11.5,
                        fontWeight: 700,
                        color: isDetectingLocation ? '#166534' : '#1e3a8a',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                      onClick={handleDetectCurrentLocation}
                      disabled={isDetectingLocation}
                    >
                      <Crosshair size={12} className={isDetectingLocation ? 'pg-spin-fast' : ''} />
                      {isDetectingLocation ? 'Detecting Live GPS...' : 'Use Current Location'}
                    </button>
                  </div>

                  <div className="pg-form-row-2">
                    <div className="pg-input-group">
                      <label className="pg-input-label">Full Name *</label>
                      <input
                        type="text"
                        className="pg-input-field"
                        placeholder="Enter recipient full name"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        required
                      />
                    </div>

                    <div className="pg-input-group">
                      <label className="pg-input-label">Mobile Number *</label>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <span style={{ padding: '10px 12px', background: '#e2e8f0', borderRadius: 8, fontSize: 13, fontWeight: 700, color: '#334155' }}>
                          +91
                        </span>
                        <input
                          type="tel"
                          maxLength={10}
                          className="pg-input-field"
                          style={{ flex: 1 }}
                          placeholder="10-digit mobile number"
                          value={formData.mobile}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              mobile: e.target.value.replace(/\D/g, '').slice(0, 10),
                            })
                          }
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pg-input-group">
                    <label className="pg-input-label">House / Flat / Building *</label>
                    <input
                      type="text"
                      className="pg-input-field"
                      placeholder="e.g. Flat 204, Sai Krupa Residency"
                      value={formData.house}
                      onChange={(e) => setFormData({ ...formData, house: e.target.value })}
                      required
                    />
                  </div>

                  <div className="pg-input-group">
                    <label className="pg-input-label">Street / Area / Landmark *</label>
                    <input
                      type="text"
                      className="pg-input-field"
                      placeholder="e.g. Near Main Chowk, Wakad"
                      value={formData.street}
                      onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                      required
                    />
                  </div>

                  <div className="pg-form-row-2">
                    <div className="pg-input-group">
                      <label className="pg-input-label">Pincode *</label>
                      <input
                        type="text"
                        maxLength={6}
                        className="pg-input-field"
                        placeholder="e.g. 411018"
                        value={formData.pincode}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                          })
                        }
                        required
                      />
                    </div>

                    <div className="pg-input-group">
                      <label className="pg-input-label">City *</label>
                      <input
                        type="text"
                        className="pg-input-field"
                        placeholder="e.g. Pimpri-Chinchwad"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  {/* Address Classification */}
                  <div style={{ marginBottom: 18 }}>
                    <label className="pg-input-label" style={{ display: 'block', marginBottom: 8 }}>
                      Address Classification
                    </label>
                    <div className="pg-pill-radio-group">
                      {['Residence', 'Clinic / Lab', 'Hospital Ward', 'Other'].map((c) => (
                        <button
                          key={c}
                          type="button"
                          className={`pg-pill-radio-btn ${classification === c ? 'active' : ''}`}
                          onClick={() => setClassification(c)}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Delivery Time Window */}
                  <div style={{ marginBottom: 18 }}>
                    <label className="pg-input-label" style={{ display: 'block', marginBottom: 8 }}>
                      Preferred Delivery Slot
                    </label>
                    <div className="pg-pill-radio-group">
                      {['Express (30–45 mins)', 'Today Evening (6–9 PM)', 'Tomorrow Morning'].map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          className={`pg-pill-radio-btn ${selectedSlot === slot ? 'active' : ''}`}
                          onClick={() => setSelectedSlot(slot)}
                        >
                          <Clock size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                    <button
                      type="button"
                      style={{ background: 'none', border: 'none', color: '#64748b', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                      onClick={() => {
                        setEditingId(null);
                        setIsFormExpanded(false);
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      style={{ background: '#056b46', color: '#ffffff', border: 'none', borderRadius: 10, padding: '10px 20px', fontSize: 13.5, fontWeight: 700, cursor: 'pointer' }}
                    >
                      {editingId ? 'Update Address' : 'Save Address'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Right Column: Live Geo-Fence Map & Real Dispatch Summary */}
          <div>
            {/* Live Delivery Geo-Fence */}
            <div className="pg-geo-fence-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{ fontSize: 14, fontWeight: 800, color: '#0e1e38', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Crosshair size={16} color="#056b46" /> Live Delivery Geo-Fence
                </span>
                <span style={{ background: '#dcfce7', color: '#15803d', fontSize: 10.5, fontWeight: 700, padding: '2px 8px', borderRadius: 4 }}>
                  {activeCityLabel}
                </span>
              </div>

              <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid #e2e8f0', marginBottom: 12 }}>
                <iframe
                  title="Live Delivery Location Map"
                  src={mapEmbedUrl}
                  width="100%"
                  height="170"
                  style={{ border: 0, display: 'block' }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              <div className="pg-geo-dual-badges">
                <div className="pg-geo-badge-box">
                  <div style={{ color: '#0284c7', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5, marginBottom: 2 }}>
                    <Snowflake size={13} /> Thermal Box
                  </div>
                  <div style={{ color: '#64748b' }}>2°C - 8°C Monitored</div>
                </div>

                <div className="pg-geo-badge-box">
                  <div style={{ color: '#056b46', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5, marginBottom: 2 }}>
                    <QrCode size={13} /> Batch Sealed
                  </div>
                  <div style={{ color: '#64748b' }}>Tamper-evident QR</div>
                </div>
              </div>
            </div>

            {/* Real Dispatch Summary */}
            <div className="pg-order-summary-box">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <span style={{ fontSize: 16, fontWeight: 800, color: '#0e1e38' }}>Dispatch Summary</span>
                <span style={{ fontSize: 11, color: '#056b46', fontWeight: 700 }}>
                  {cartItems.length > 0 ? `${totalUnits} item(s) ready` : 'Cart Empty'}
                </span>
              </div>

              {cartItems.length === 0 ? (
                <div style={{ padding: '16px 12px', background: '#f8fafc', borderRadius: 10, textAlign: 'center', marginBottom: 16 }}>
                  <ShoppingBag size={24} color="#94a3b8" style={{ marginBottom: 6 }} />
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#334155', marginBottom: 6 }}>
                    No medicines in your dispatch cart yet
                  </div>
                  <button
                    type="button"
                    style={{
                      background: '#056b46',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: 8,
                      padding: '8px 14px',
                      fontSize: 12.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                    onClick={() => onNavigateTab && onNavigateTab('find')}
                  >
                    Browse & Add Medicines
                  </button>
                </div>
              ) : (
                <>
                  <div style={{ fontSize: 13, color: '#334155', display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                    {cartItems.map((item) => (
                      <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                        <span>
                          {item.name} <span style={{ color: '#64748b' }}>({item.pharmacyName || 'Verified Pharmacy'})</span>
                        </span>
                        <strong style={{ whiteSpace: 'nowrap' }}>
                          x{item.quantity} • ₹{(item.price * item.quantity).toFixed(2)}
                        </strong>
                      </div>
                    ))}
                  </div>

                  <div className="pg-summary-stat-line" style={{ paddingTop: 10, borderTop: '1px solid #f1f5f9' }}>
                    <span className="pg-summary-stat-label">Handling &amp; Local Delivery</span>
                    <span className="pg-summary-stat-val" style={{ color: '#056b46' }}>
                      {deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge.toFixed(2)}`}
                    </span>
                  </div>

                  <div className="pg-order-total-row">
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#64748b' }}>Total Payable</div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>Slot: {selectedSlot}</div>
                    </div>
                    <div className="pg-order-total-num">₹{totalAmount.toFixed(2)}</div>
                  </div>
                </>
              )}

              <button
                type="button"
                className="pg-btn-choose-generic"
                style={{ marginTop: 20, opacity: cartItems.length === 0 ? 0.6 : 1 }}
                onClick={handleConfirmDispatch}
              >
                Confirm Order &amp; Dispatch <ArrowRight size={16} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center', fontSize: 11, color: '#64748b', marginTop: 12 }}>
                <ShieldCheck size={14} color="#056b46" />
                <span>Verified by {activeCityLabel} Local Dispensary Network</span>
              </div>

              <div
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 10,
                  padding: 12,
                  marginTop: 16,
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                  fontSize: 11.5,
                  color: '#475569',
                }}
              >
                <Info size={14} color="#056b46" style={{ marginTop: 2, flexShrink: 0 }} />
                <span>
                  Your order details, recipient mobile number, and live GPS address stay saved privately to your account.
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer
        onLinkClick={(id) => {
          if (id === 'home' && onNavigateTab) onNavigateTab('home');
        }}
      />
    </div>
  );
};

export default DeliveryAddressPage;
