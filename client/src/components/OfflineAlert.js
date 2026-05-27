import React, { useState, useEffect } from 'react';

const OfflineAlert = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className="offline-alert">
      <div className="d-flex align-items-center justify-content-center gap-3">
        <i className="bi bi-wifi-off fs-5"></i>
        <div>
          <strong>No Internet Connection</strong>
          <span className="ms-2">Please check your network connection. This grocery service works only online.</span>
        </div>
      </div>
    </div>
  );
};

export default OfflineAlert;
