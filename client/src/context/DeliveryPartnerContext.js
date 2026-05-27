import React, { createContext, useContext, useState, useEffect } from 'react';
import { dpAuthAPI } from '../services/api';

const DeliveryPartnerContext = createContext();

export const DeliveryPartnerProvider = ({ children }) => {
  const [partner, setPartner] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // sessionStorage is per-browser-tab/window — each browser stays independent on reload
    const token = sessionStorage.getItem('dp_token');
    const saved = sessionStorage.getItem('dp_user');
    if (token && saved) {
      setPartner(JSON.parse(saved));
      dpAuthAPI.getProfile()
        .then(res => {
          setPartner(res.data.deliveryPartner);
          sessionStorage.setItem('dp_user', JSON.stringify(res.data.deliveryPartner));
        })
        .catch(() => {
          sessionStorage.removeItem('dp_token');
          sessionStorage.removeItem('dp_user');
          setPartner(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const res = await dpAuthAPI.login({ email, password });
    const { token, deliveryPartner } = res.data;
    sessionStorage.setItem('dp_token', token);
    sessionStorage.setItem('dp_user', JSON.stringify(deliveryPartner));
    setPartner(deliveryPartner);
    return deliveryPartner;
  };

  const register = async (data) => {
    const res = await dpAuthAPI.register(data);
    const { token, deliveryPartner } = res.data;
    sessionStorage.setItem('dp_token', token);
    sessionStorage.setItem('dp_user', JSON.stringify(deliveryPartner));
    setPartner(deliveryPartner);
    return deliveryPartner;
  };

  const logout = () => {
    sessionStorage.removeItem('dp_token');
    sessionStorage.removeItem('dp_user');
    setPartner(null);
  };

  const updatePartner = (updated) => {
    setPartner(updated);
    sessionStorage.setItem('dp_user', JSON.stringify(updated));
  };

  return (
    <DeliveryPartnerContext.Provider value={{ partner, loading, login, register, logout, updatePartner }}>
      {children}
    </DeliveryPartnerContext.Provider>
  );
};

export const useDeliveryPartner = () => {
  const ctx = useContext(DeliveryPartnerContext);
  if (!ctx) throw new Error('useDeliveryPartner must be used within DeliveryPartnerProvider');
  return ctx;
};
