import { useState, useEffect } from 'react';
import { getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';
import { waitForInq } from '../utils';
import { SdkConfig } from '../constants';

interface UseNuanceConfigOptions {
  pageMarker?: string;
}

export default function useNuanceConfig(options: UseNuanceConfigOptions = {}) {
  const { pageMarker = '38381354' } = options;
  const [config, setConfig] = useState<SdkConfig | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    setIsLoading(true);
    getSdkConfig()
      .then(sdkConfig => {
        setConfig(sdkConfig);
        waitForInq(pageMarker);
      })
      .catch(err => {
        setError(err);
        console.error('Failed to load SDK config', err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [pageMarker]);

  return { config, isLoading, error };
};
