import React, { useState } from 'react';
import { deliveryAPI } from '../services/api';
import { SHOP } from './Navbar';
import toast from 'react-hot-toast';

const DeliveryChecker = ({ onResult }) => {
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState(null);

  const checkDelivery = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser.');
      return;
    }
    setChecking(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const res = await deliveryAPI.check({ lat: latitude, lng: longitude });
          setResult(res.data);
          if (onResult) onResult(res.data);
        } catch {
          toast.error('Failed to check delivery availability.');
        } finally {
          setChecking(false);
        }
      },
      () => {
        setChecking(false);
        toast.error('Location access denied. Please enable location to check delivery.');
      },
      { timeout: 10000 }
    );
  };

  return (
    <div>
      <button
        className="btn fw-semibold rounded-pill"
        style={{
          background: 'rgba(255,255,255,0.18)',
          color: 'white',
          border: '2px solid rgba(255,255,255,0.5)',
          padding: '10px 24px',
          fontSize: '0.95rem',
          transition: 'all 0.25s',
        }}
        onClick={checkDelivery}
        disabled={checking}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.3)'; }}
        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.18)'; }}
      >
        {checking ? (
          <><span className="spinner-border spinner-border-sm me-2"></span>Checking location...</>
        ) : (
          <><i className="bi bi-geo-alt-fill me-2"></i>Check Delivery to My Location</>
        )}
      </button>

      {result && (
        <div className={`mt-3 p-4 rounded-4 fade-in ${result.isDeliverable ? '' : ''}`}
          style={{
            background: result.isDeliverable
              ? 'rgba(255,255,255,0.18)'
              : 'rgba(255,255,255,0.15)',
            border: result.isDeliverable
              ? '2px solid rgba(76,175,80,0.7)'
              : '2px solid rgba(255,152,0,0.7)',
            backdropFilter: 'blur(4px)',
          }}>

          {result.isDeliverable ? (
            <div style={{ color: 'white' }}>
              <div className="d-flex align-items-center gap-2 mb-1">
                <i className="bi bi-check-circle-fill" style={{ color: '#a5d6a7', fontSize: '1.3rem' }}></i>
                <strong style={{ fontSize: '1.05rem' }}>We deliver to your location! 🎉</strong>
              </div>
              <small style={{ color: 'rgba(255,255,255,0.85)' }}>
                Distance: <strong>{result.distanceKm} km</strong> from {SHOP.name}, {SHOP.location}
              </small>
            </div>
          ) : (
            <div style={{ color: 'white' }}>
              <div className="d-flex align-items-center gap-2 mb-2">
                <i className="bi bi-exclamation-triangle-fill" style={{ color: '#ffcc02', fontSize: '1.3rem' }}></i>
                <strong style={{ fontSize: '1.05rem' }}>Delivery Not Available to Your Location</strong>
              </div>
              <p style={{ color: 'rgba(255,255,255,0.88)', fontSize: '0.92rem', marginBottom: 14 }}>
                Delivery is currently available only within <strong>3 KM</strong> of {SHOP.location}.
                Your location is outside our delivery area.
                Please visit our shop directly or contact us.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <a href={SHOP.phoneHref}
                  className="btn btn-sm fw-semibold"
                  style={{ background: '#ff9800', color: 'white', borderRadius: 20, padding: '8px 18px' }}>
                  <i className="bi bi-telephone-fill me-1"></i>Call: {SHOP.phone}
                </a>
                <a href={SHOP.whatsapp} target="_blank" rel="noreferrer"
                  className="btn btn-sm fw-semibold"
                  style={{ background: '#25d366', color: 'white', borderRadius: 20, padding: '8px 18px' }}>
                  <i className="bi bi-whatsapp me-1"></i>WhatsApp Us
                </a>
                <button className="btn btn-sm fw-semibold"
                  style={{ background: 'rgba(255,255,255,0.2)', color: 'white', borderRadius: 20, padding: '8px 18px', border: '1px solid rgba(255,255,255,0.4)' }}>
                  <i className="bi bi-shop me-1"></i>Store Pickup
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DeliveryChecker;
