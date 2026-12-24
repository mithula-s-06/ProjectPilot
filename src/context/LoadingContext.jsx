import React, { createContext, useState, useCallback, useRef } from 'react';
import LoadingOverlay from '../components/LoadingOverlay';

export const LoadingContext = createContext();

export const LoadingProvider = ({ children }) => {
  const [loadingState, setLoadingState] = useState(null);
  const activeCountRef = useRef(0);

  const startLoading = useCallback((title = 'Updating...', subtitle) => {
    activeCountRef.current += 1;
    setLoadingState({
      title,
      subtitle:
        subtitle || 'Please wait while we process your request and sync with the server.',
    });
  }, []);

  const stopLoading = useCallback(() => {
    activeCountRef.current = Math.max(0, activeCountRef.current - 1);
    if (activeCountRef.current === 0) {
      setLoadingState(null);
    }
  }, []);

  const withLoading = useCallback(
    async (title, fn, subtitle) => {
      startLoading(title, subtitle);
      try {
        return await fn();
      } finally {
        stopLoading();
      }
    },
    [startLoading, stopLoading]
  );

  return (
    <LoadingContext.Provider value={{ isLoading: Boolean(loadingState), startLoading, stopLoading, withLoading }}>
      {children}
      <LoadingOverlay
        isOpen={Boolean(loadingState)}
        title={loadingState?.title}
        subtitle={loadingState?.subtitle}
      />
    </LoadingContext.Provider>
  );
};
