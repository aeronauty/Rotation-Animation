import { useCallback, useEffect, useState } from 'react';
import { Params, parseParamsFromURL, updateURL, mergeWithDefaults } from '../lib/params';

/**
 * Custom hook for bidirectional URL parameter synchronization
 * Automatically syncs state changes to URL and loads initial state from URL
 */
export function useQuerySync() {
  const [params, setParams] = useState<Params>(() => {
    // Initialize from URL on first load
    const urlParams = parseParamsFromURL(new URLSearchParams(window.location.search));
    return mergeWithDefaults(urlParams);
  });

  // Update URL when params change
  useEffect(() => {
    updateURL(params);
  }, [params]);

  // Listen for browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const urlParams = parseParamsFromURL(new URLSearchParams(window.location.search));
      setParams(mergeWithDefaults(urlParams));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const updateParam = useCallback(<K extends keyof Params>(key: K, value: Params[K]) => {
    setParams(prev => ({ ...prev, [key]: value }));
  }, []);

  const updateParams = useCallback((updates: Partial<Params>) => {
    setParams(prev => ({ ...prev, ...updates }));
  }, []);

  const resetParams = useCallback(() => {
    setParams(mergeWithDefaults({}));
  }, []);

  return {
    params,
    updateParam,
    updateParams,
    resetParams,
  };
}


