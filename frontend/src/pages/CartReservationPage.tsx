import React, { useState, useEffect } from 'react';
import {
  Clock,
  ShieldCheck,
  Trash2,
  Truck,
  Building2,
  Lock,
  Snowflake,
  RotateCcw,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Pill,
  ShoppingBag
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { getStoredLiveLocation } from '../utils/liveLocation';
import {
  getCartItems,
  updateCartItemQty,
  removeFromCart,
  type CartItem,
} from '../utils/cartStore';
import '../styles/checkoutFlow.css';

interface CartReservationPageProps {
  onNavigateTab?: (tab: string) => void;
  onContinueShopping?: () => void;
  onProceedToAddress?: () => void;
}

export const CartReservationPage: React.FC<CartReservationPageProps> = ({
  onNavigateTab,
  onContinueShopping,
  onProceedToAddress,
}) => {
  const [fulfillmentMode, setFulfillmentMode] = useState<'delivery' | 'pickup'>('delivery');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [liveLocLabel, setLiveLocLabel] = useState<string>(() => {
    const loc = getStoredLiveLocation();
    return loc.label && loc.label !== 'Detecting location...' ? loc.label : 'Your Live Area';
  });

  // 15-Minute Countdown Timer
  const [secondsRemaining, setSecondsRemaining] = useState<number>(14 * 60 + 55);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const [items, setItems] = useState<CartItem[]>(() => getCartItems());

  useEffect(() => {
    const syncCart = () => setItems(getCartItems());
    const syncLoc = (e: any) => {
      if (e.detail?.label && e.detail.label !== 'Detecting location...') {
        setLiveLocLabel(e.detail.label);
      }
    };
    window.addEventListener('pg_cart_updated', syncCart);
    window.addEventListener('pg_live_location_updated', syncLoc);
    return () => {
      window.removeEventListener('pg_cart_updated', syncCart);
      window.removeEventListener('pg_live_location_updated', syncLoc);
    };
  }, []);

  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleQty = (id: string | number, delta: number) => {
    setItems(updateCartItemQty(id, delta));
  };

  const handleDelete = (id: string | number, name: string) => {
    setItems(removeFromCart(id));
    showNotification(`Removed ${name} from your reservation hold.`);
  };

  const totalUnits = items.reduce((sum, it) => sum + it.quantity, 0);
  const subtotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
  const deliveryCharge = items.length === 0 ? 0 : fulfillmentMode === 'delivery' ? (subtotal >= 200 ? 0 : 25.0) : 0.0;
  const total = subtotal + deliveryCharge;
  const activePharmacyName = items.find((i) => i.pharmacyName)?.pharmacyName || `Verified Pharmacy (${liveLocLabel})`;
  const activeDistanceText = items.find((i) => i.distanceText)?.distanceText || 'within 5 km';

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

      {/* Navbar with Orders / Cart tab active */}
      <Navbar
        currentTab="orders"
        onTabChange={(tab) => {
          if (onNavigateTab) onNavigateTab(tab);
        }}
        cartCount={totalUnits}
      />

      <main className="pg-flow-main">
        {/* Header & Batch Hold Timer Pill */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 14 }}>
          <div>
            <div className="pg-flow-pretitle">
              <CheckCircle2 size={13} />
              <span>LIVE INVENTORY SYNCHRONIZED</span>
            </div>
            <h1 className="pg-flow-title" style={{ margin: '2px 0 6px' }}>My Cart &amp; Reservation</h1>
            <div style={{ fontSize: 14, color: '#64748b', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Building2 size={15} color="#056b46" />
              <span>Fulfilling from <strong>{activePharmacyName}</strong> ({activeDistanceText})</span>
            </div>
          </div>

          <div
            style={{
              background: '#ffffff',
              border: '1.5px solid #e2e8f0',
              borderRadius: 14,
              padding: '10px 18px',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)',
            }}
          >
            <Clock size={18} color="#056b46" />
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                Batch Hold Remaining
              </div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#0e1e38', fontFamily: 'monospace' }}>
                {formatTimer(secondsRemaining)}
              </div>
            </div>
          </div>
        </div>

        {/* 2-Column Cart Grid */}
        <div className="pg-cart-grid">
          {/* Left Column: Items List & Fulfillment Mode */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: '#64748b', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                PRESCRIBED ITEMS <span style={{ color: '#0e1e38' }}>({items.length} items)</span>
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#056b46', display: 'flex', alignItems: 'center', gap: 4 }}>
                <ShieldCheck size={14} /> Rx Quality Verified
              </div>
            </div>

            {items.length === 0 ? (
              <div
                style={{
                  background: '#ffffff',
                  border: '1.5px dashed #cbd5e1',
                  borderRadius: 16,
                  padding: '32px 24px',
                  textAlign: 'center',
                  marginBottom: 20,
                }}
              >
                <ShoppingBag size={30} color="#94a3b8" style={{ marginBottom: 8 }} />
                <div style={{ fontSize: 16, fontWeight: 800, color: '#0e1e38', marginBottom: 6 }}>
                  No medicines reserved in your cart yet
                </div>
                <p style={{ fontSize: 13.5, color: '#64748b', margin: '0 0 16px' }}>
                  Search medicines or compare nearby medical stores within 5 km of {liveLocLabel} to add items.
                </p>
                <button
                  type="button"
                  className="pg-btn-choose-generic"
                  style={{ width: 'auto', display: 'inline-flex', padding: '10px 20px' }}
                  onClick={() => {
                    if (onContinueShopping) onContinueShopping();
                    else if (onNavigateTab) onNavigateTab('find');
                  }}
                >
                  Browse Medicines <ArrowRight size={15} />
                </button>
              </div>
            ) : (
              items.map((item) => (
              <div key={item.id} className="pg-cart-item-card">
                <div className="pg-cart-item-left">
                  <div className="pg-cart-item-icon">
                    <Pill size={22} />
                  </div>
                  <div>
                    <div className="pg-cart-item-name-row">
                      <span className="pg-cart-item-name">{item.name}</span>
                      <span className="pg-tag-recommended" style={{ padding: '2px 8px', fontSize: 11 }}>
                        {item.brandTag}
                      </span>
                    </div>
                    <div className="pg-cart-item-sub">{item.details}</div>
                    <div className="pg-cart-batch-tag">
                      {item.pharmacyName ? `${item.pharmacyName} • ` : ''}{item.batch}
                    </div>
                  </div>
                </div>

                <div className="pg-cart-item-right">
                  <div className="pg-cart-price-block">
                    <div className="pg-cart-price-num">₹{(item.price * item.quantity).toFixed(2)}</div>
                    <div className="pg-cart-price-rate">₹{item.price.toFixed(2)} / unit</div>
                  </div>

                  <div className="pg-stepper-inner">
                    <button
                      type="button"
                      className="pg-stepper-btn"
                      onClick={() => handleQty(item.id, -1)}
                    >
                      -
                    </button>
                    <span className="pg-stepper-val">{item.quantity}</span>
                    <button
                      type="button"
                      className="pg-stepper-btn"
                      onClick={() => handleQty(item.id, 1)}
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 4 }}
                    onClick={() => handleDelete(item.id, item.name)}
                    title="Remove item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
            )}

            {/* Fulfillment Mode */}
            <div className="pg-fulfillment-card">
              <div className="pg-fulfillment-header">
                <h3 className="pg-fulfillment-title">Fulfillment Mode</h3>
                <Truck size={18} color="#056b46" />
              </div>
              <p className="pg-fulfillment-subtitle">
                Choose how you wish to receive your medication from {activePharmacyName}
              </p>

              <div className="pg-fulfillment-options-grid">
                {/* Mode 1: Home Delivery */}
                <div
                  className={`pg-fulfillment-option-box ${fulfillmentMode === 'delivery' ? 'selected' : ''}`}
                  onClick={() => setFulfillmentMode('delivery')}
                >
                  <div className="pg-fulfillment-opt-title">
                    <span style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid #056b46', background: fulfillmentMode === 'delivery' ? '#056b46' : '#ffffff', display: 'inline-block' }} />
                    <Truck size={16} color="#056b46" />
                    Home Delivery
                  </div>
                  <p className="pg-fulfillment-opt-desc">
                    45-min courier delivery direct to your doorstep with cold-chain packaging.
                  </p>
                  <div className="pg-fulfillment-opt-footer">
                    <span style={{ color: '#0e1e38' }}>{subtotal >= 200 ? 'FREE over ₹200' : 'Fee: ₹25.00'}</span>
                    <span style={{ color: '#056b46', background: '#dcfce7', padding: '2px 8px', borderRadius: 4 }}>
                      Speed Dispatch
                    </span>
                  </div>
                </div>

                {/* Mode 2: Store Pickup */}
                <div
                  className={`pg-fulfillment-option-box ${fulfillmentMode === 'pickup' ? 'selected' : ''}`}
                  onClick={() => setFulfillmentMode('pickup')}
                >
                  <div className="pg-fulfillment-opt-title">
                    <span style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid #056b46', background: fulfillmentMode === 'pickup' ? '#056b46' : '#ffffff', display: 'inline-block' }} />
                    <Building2 size={16} color="#056b46" />
                    Reserve for Pharmacy Pickup
                  </div>
                  <p className="pg-fulfillment-opt-desc">
                    Packed and reserved at {activePharmacyName} counter within 15 minutes.
                  </p>
                  <div className="pg-fulfillment-opt-footer">
                    <span style={{ color: '#056b46' }}>FREE Pickup</span>
                    <span style={{ color: '#0284c7', background: '#e0f2fe', padding: '2px 8px', borderRadius: 4 }}>
                      Ready in 15 mins
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Clinical Bioequivalence Disclaimer */}
            <div
              style={{
                marginTop: 20,
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 12,
                padding: '14px 18px',
                fontSize: 12.5,
                color: '#64748b',
                lineHeight: 1.5,
              }}
            >
              All generic substitutions are chemically bioequivalent to brand-name prescriptions under CDSCO norms. The dispensing pharmacist at {activePharmacyName} will inspect batch expiry prior to sealing.
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <div>
            <div className="pg-order-summary-box">
              <div className="pg-order-summary-title">
                <span>Order Summary</span>
                <ShoppingBag size={18} color="#056b46" />
              </div>

              <div className="pg-summary-stat-line">
                <span className="pg-summary-stat-label">Items Subtotal ({totalUnits})</span>
                <span className="pg-summary-stat-val">₹{subtotal.toFixed(2)}</span>
              </div>

              <div className="pg-summary-stat-line">
                <span className="pg-summary-stat-label">Delivery Charge</span>
                <span className="pg-summary-stat-val">
                  {deliveryCharge === 0 ? <span style={{ color: '#056b46' }}>FREE</span> : `₹${deliveryCharge.toFixed(2)}`}
                </span>
              </div>

              {fulfillmentMode === 'delivery' && subtotal > 0 && subtotal < 200 && (
                <div className="pg-free-del-progress">
                  <Truck size={14} />
                  <span>Add <strong>₹{(200 - subtotal).toFixed(2)}</strong> more for Free Delivery!</span>
                </div>
              )}

              <div className="pg-summary-stat-line">
                <span className="pg-summary-stat-label">Applied Pharmacist Verification</span>
                <span className="pg-summary-stat-val" style={{ color: '#056b46' }}>FREE</span>
              </div>

              <div className="pg-order-total-row">
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#64748b' }}>Total Amount</div>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>Inclusive of all pharmaceutical taxes</div>
                </div>
                <div className="pg-order-total-num">₹{total.toFixed(2)}</div>
              </div>

              <button
                type="button"
                className="pg-btn-choose-generic"
                style={{ marginTop: 20 }}
                onClick={() => {
                  if (onProceedToAddress) onProceedToAddress();
                }}
              >
                Continue to Address &amp; Slot <ArrowRight size={16} />
              </button>

              <button
                type="button"
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748b',
                  fontSize: 13,
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  width: '100%',
                  marginTop: 14,
                  cursor: 'pointer',
                }}
                onClick={() => {
                  if (onContinueShopping) onContinueShopping();
                  else if (onNavigateTab) onNavigateTab('find');
                }}
              >
                <ArrowLeft size={14} /> Continue Shopping
              </button>

              {/* 3 Trust Icons */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 8,
                  marginTop: 22,
                  paddingTop: 16,
                  borderTop: '1px solid #f1f5f9',
                  textAlign: 'center',
                  fontSize: 11,
                  color: '#64748b',
                  fontWeight: 600,
                }}
              >
                <div>
                  <Lock size={16} color="#056b46" style={{ margin: '0 auto 4px' }} />
                  <div>Secure Escrow</div>
                </div>
                <div>
                  <Snowflake size={16} color="#056b46" style={{ margin: '0 auto 4px' }} />
                  <div>Cold Storage</div>
                </div>
                <div>
                  <RotateCcw size={16} color="#056b46" style={{ margin: '0 auto 4px' }} />
                  <div>Instant Return</div>
                </div>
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

export default CartReservationPage;
