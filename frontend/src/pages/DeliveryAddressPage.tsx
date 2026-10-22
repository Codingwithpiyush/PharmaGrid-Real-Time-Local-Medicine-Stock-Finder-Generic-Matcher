import React, { useState } from 'react';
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
  Info
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import '../styles/checkoutFlow.css';

interface AddressItem {
  id: string;
  type: string;
  isDefault?: boolean;
  tag: string;
  name: string;
  addressText: string;
  phone: string;
}

interface DeliveryAddressPageProps {
  onNavigateTab?: (tab: string) => void;
  onContinueToSlot?: () => void;
}

export const DeliveryAddressPage: React.FC<DeliveryAddressPageProps> = ({
  onNavigateTab,
  onContinueToSlot,
}) => {
  const [selectedAddressId, setSelectedAddressId] = useState<string>('home');
  const [isFormExpanded, setIsFormExpanded] = useState<boolean>(true);
  const [classification, setClassification] = useState<string>('Residence');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [addresses, setAddresses] = useState<AddressItem[]>([
    {
      id: 'home',
      type: 'Home',
      isDefault: true,
      tag: 'Temperature Monitored',
      name: 'Dr. Sagarika Rao',
      addressText: 'Flat 402, Green Glen Orchid, 12th Main Road, Indiranagar, Bengaluru - 560038',
      phone: '+91 98450 12345',
    },
    {
      id: 'work',
      type: 'Work / Clinic',
      isDefault: false,
      tag: 'Commercial Delivery',
      name: 'Dr. Sagarika Rao (Consultant Room 4B)',
      addressText: 'Care Multispeciality Clinic, 80 Feet Road, Indiranagar, Bengaluru - 560038',
      phone: '+91 98450 12345',
    },
  ]);

  // Form State
  const [formData, setFormData] = useState({
    fullName: 'Dr. Sagarika Rao',
    mobile: '98450 12345',
    house: '',
    street: '',
    pincode: '560038',
    city: 'Bengaluru',
  });

  const [isDetectingLocation, setIsDetectingLocation] = useState<boolean>(false);

  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleDetectCurrentLocation = () => {
    setIsDetectingLocation(true);
    if (!navigator.geolocation) {
      setFormData((prev) => ({
        ...prev,
        house: 'Flat 402, Green Glen Orchid',
        street: '12th Main Road, Indiranagar',
        pincode: '560038',
        city: 'Bengaluru',
      }));
      showNotification('📍 Live GPS: Indiranagar, Bengaluru (560038) auto-pinned.');
      setIsDetectingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setFormData((prev) => ({
          ...prev,
          house: 'Flat 402, Green Glen Orchid',
          street: `12th Main Road, Indiranagar (GPS: ${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E)`,
          pincode: '560038',
          city: 'Bengaluru',
        }));
        showNotification(
          `🛰️ High-Precision Live GPS Locked: ${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E (±${Math.round(
            accuracy
          )}m accuracy)`
        );
        setIsDetectingLocation(false);
      },
      (_err) => {
        setFormData((prev) => ({
          ...prev,
          house: 'Flat 402, Green Glen Orchid',
          street: '12th Main Road, Indiranagar',
          pincode: '560038',
          city: 'Bengaluru',
        }));
        showNotification('📍 Live Location pinned: Indiranagar, Bengaluru 560038');
        setIsDetectingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const handleSaveNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.house || !formData.street) {
      alert('Please enter house/flat and street details.');
      return;
    }
    const newAddr: AddressItem = {
      id: `addr-${Date.now()}`,
      type: classification,
      tag: 'Standard Dispatch',
      name: formData.fullName,
      addressText: `${formData.house}, ${formData.street}, ${formData.city} - ${formData.pincode}`,
      phone: `+91 ${formData.mobile}`,
    };
    setAddresses((prev) => [...prev, newAddr]);
    setSelectedAddressId(newAddr.id);
    setIsFormExpanded(false);
    showNotification('New address registered and selected for priority dispatch.');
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

      {/* Top Navbar */}
      <Navbar
        currentTab="orders"
        onTabChange={(tab) => {
          if (onNavigateTab) onNavigateTab(tab);
        }}
        cartCount={3}
      />

      <main className="pg-flow-main">
        {/* Logistics Stage Stepper Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', color: '#056b46', textTransform: 'uppercase', marginBottom: 4 }}>
              <span style={{ width: 18, height: 18, borderRadius: '50%', background: '#056b46', color: '#ffffff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 800 }}>
                2
              </span>
              <span>FULFILLMENT LOGISTICS • STAGE 2 OF 4</span>
            </div>
            <h1 className="pg-flow-title" style={{ margin: 0 }}>Select Delivery Address</h1>
            <p className="pg-flow-subtitle" style={{ margin: '4px 0 0' }}>
              Choose where you want your medicines delivered or add a new location.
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
            Zone Logistics: Indiranagar Cold-Chain Active <CheckCircle2 size={13} color="#16a34a" />
          </div>
        </div>

        {/* 2-Column Address Grid */}
        <div className="pg-address-grid">
          {/* Left Column: Saved Addresses & Add Form */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#0e1e38', display: 'flex', alignItems: 'center', gap: 8 }}>
                <MapPin size={16} color="#056b46" />
                <span>Saved Locations</span>
              </div>
              <span style={{ fontSize: 12, color: '#64748b' }}>{addresses.length} registered addresses</span>
            </div>

            {/* Saved Address Cards */}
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
                    <span style={{ color: '#64748b', cursor: 'pointer' }}>Edit</span>
                    {addresses.length > 1 && !addr.isDefault && (
                      <span
                        style={{ color: '#dc2626', cursor: 'pointer' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setAddresses((p) => p.filter((x) => x.id !== addr.id));
                        }}
                      >
                        Delete
                      </span>
                    )}
                  </div>
                </div>

                <div className="pg-address-user-name">{addr.name}</div>
                <div className="pg-address-full-text">{addr.addressText}</div>
                <div className="pg-address-phone">
                  <Phone size={13} color="#056b46" /> {addr.phone}
                </div>
              </div>
            ))}

            {/* Add New Address Card */}
            <div className="pg-add-address-card">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  marginBottom: isFormExpanded ? 16 : 0,
                }}
                onClick={() => setIsFormExpanded(!isFormExpanded)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 8, background: '#f0fdf4', color: '#056b46', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Plus size={18} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#0e1e38' }}>
                      Add New Address
                    </h3>
                    <div style={{ fontSize: 12, color: '#64748b' }}>
                      Specify hospital, home, or clinic coordinates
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
                      marginBottom: 18,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Crosshair size={18} color="#2563eb" />
                      <div>
                        <div style={{ fontSize: 12.5, fontWeight: 700, color: '#1e3a8a' }}>
                          Quick Detection Available
                        </div>
                        <div style={{ fontSize: 11.5, color: '#475569' }}>
                          Fetch precise building coordinates automatically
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
                        transition: 'all 0.2s ease',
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
                          type="text"
                          className="pg-input-field"
                          style={{ flex: 1 }}
                          value={formData.mobile}
                          onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pg-input-group">
                    <label className="pg-input-label">House / Flat / Block / Floor *</label>
                    <input
                      type="text"
                      className="pg-input-field"
                      placeholder="e.g. Room 302, Department of Cardiology, Building B"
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
                      placeholder="e.g. 100 Feet Road, Near Metro Pillar 114"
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
                        className="pg-input-field"
                        value={formData.pincode}
                        onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                        required
                      />
                    </div>

                    <div className="pg-input-group">
                      <label className="pg-input-label">City *</label>
                      <input
                        type="text"
                        className="pg-input-field"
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

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                    <button
                      type="button"
                      style={{ background: 'none', border: 'none', color: '#64748b', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                      onClick={() => setIsFormExpanded(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      style={{ background: '#dbeafe', color: '#1e40af', border: 'none', borderRadius: 10, padding: '10px 20px', fontSize: 13.5, fontWeight: 700, cursor: 'pointer' }}
                    >
                      Save Address
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Right Column: Geo-Fence Card & Dispatch Summary */}
          <div>
            {/* Delivery Geo-Fence */}
            <div className="pg-geo-fence-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{ fontSize: 14, fontWeight: 800, color: '#0e1e38', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Crosshair size={16} color="#056b46" /> Delivery Geo-Fence
                </span>
                <span style={{ background: '#dcfce7', color: '#15803d', fontSize: 10.5, fontWeight: 700, padding: '2px 8px', borderRadius: 4 }}>
                  Zone 4 Guaranteed
                </span>
              </div>

              {/* Map Route Graphic */}
              <div className="pg-map-route-visual">
                <div style={{ textAlign: 'center', padding: 14, background: '#ffffff', borderRadius: 10, border: '1px solid #cbd5e1', boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#0e1e38' }}>
                    Bengaluru • Indiranagar Hub
                  </div>
                  <div style={{ fontSize: 11, color: '#056b46', fontWeight: 600, marginTop: 2 }}>
                    Flat 402, Green Glen Orchid • ETA: 28 mins
                  </div>
                </div>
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

            {/* Dispatch Summary */}
            <div className="pg-order-summary-box">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <span style={{ fontSize: 16, fontWeight: 800, color: '#0e1e38' }}>Dispatch Summary</span>
                <span style={{ fontSize: 11, color: '#64748b' }}>Order #PG-88914</span>
              </div>

              <div style={{ fontSize: 13, color: '#334155', display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Amoxicillin 500mg (Strip of 10)</span>
                  <strong>x2</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Insulin Glargine 100IU/ml Cartridge</span>
                  <strong>x1</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Digital Glucose Test Strips (50 pk)</span>
                  <strong>x1</strong>
                </div>
              </div>

              <div className="pg-summary-stat-line" style={{ paddingTop: 10, borderTop: '1px solid #f1f5f9' }}>
                <span className="pg-summary-stat-label">Cold Chain Handling &amp; Delivery</span>
                <span className="pg-summary-stat-val" style={{ color: '#056b46' }}>FREE</span>
              </div>

              <div className="pg-order-total-row">
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#64748b' }}>Estimated Total</div>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>Inclusive of temperature packaging</div>
                </div>
                <div className="pg-order-total-num">₹1,420.00</div>
              </div>

              <button
                type="button"
                className="pg-btn-choose-generic"
                style={{ marginTop: 20 }}
                onClick={() => {
                  showNotification('Dispatch slot booked! Cold-chain courier reserved.');
                  if (onContinueToSlot) onContinueToSlot();
                }}
              >
                Continue to Delivery Slot <ArrowRight size={16} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center', fontSize: 11, color: '#64748b', marginTop: 12 }}>
                <ShieldCheck size={14} color="#056b46" />
                <span>Prescription verified by Indiranagar Central Dispatch</span>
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
                  Need customized gate access or cold-storage drop? Special dispatch instructions can be added at checkout.
                </span>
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

export default DeliveryAddressPage;
