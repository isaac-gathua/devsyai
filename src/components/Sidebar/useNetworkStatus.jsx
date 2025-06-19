import { useState, useEffect } from 'react';

// Custom hook to monitor internet connection
const useNetworkStatus = (showSnackbar) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const updateNetworkStatus = () => {
      const wasOnline = isOnline;
      const nowOnline = navigator.onLine;

      if (wasOnline !== nowOnline) {
        setIsOnline(nowOnline);
        if (nowOnline) {
          showSnackbar('You are online!', 'success');
        } else {
          showSnackbar('You are offline!', 'error');
        }
      }
    };

    updateNetworkStatus();

    window.addEventListener('online', updateNetworkStatus);
    window.addEventListener('offline', updateNetworkStatus);

    return () => {
      window.removeEventListener('online', updateNetworkStatus);
      window.removeEventListener('offline', updateNetworkStatus);
    };
  }, [isOnline, showSnackbar]);

  return isOnline;
};

export default useNetworkStatus;