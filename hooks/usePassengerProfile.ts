import { useCallback, useEffect, useState } from 'react';

import {
  fetchMissionCodeBySlug,
  fetchMissionPassengers,
  findPassenger,
  Passenger,
} from '@/services/passengers';
import { getRegistration, getScannedSlug } from '@/utils/storage';

type State = {
  loading: boolean;
  error: string | null;
  missionCode: string | null;
  passenger: Passenger | null;
  missionCount: number;
};

/**
 * scanned ticket slug -> mission code -> passengers of that mission
 * -> the one whose nasa_id equals the NASA ID the user entered.
 * Pass `nasaIdOverride` to look up a manually typed ID.
 */
export default function usePassengerProfile(
  slugParam?: string,
  nasaIdOverride?: string,
  enabled: boolean = true
) {
  const [state, setState] = useState<State>({
    loading: true,
    error: null,
    missionCode: null,
    passenger: null,
    missionCount: 0,
  });
  const [reloadKey, setReloadKey] = useState(0);
  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let active = true;
    if (!enabled) return;

    (async () => {
      setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const slug = slugParam || (await getScannedSlug());
        if (!slug) throw new Error('No ticket scanned yet.');

        const reg = await getRegistration();
        const nasaId = nasaIdOverride || reg?.nasaId || '';

        const missionCode = await fetchMissionCodeBySlug(slug);
        const passengers = await fetchMissionPassengers(missionCode);
        const passenger = findPassenger(passengers, nasaId, reg?.email);

        if (!active) return;
        setState({
          loading: false,
          error: null,
          missionCode,
          passenger,
          missionCount: passengers.length,
        });
      } catch (e: any) {
        if (!active) return;
        setState((s) => ({
          ...s,
          loading: false,
          error: e?.message || 'Something went wrong.',
        }));
      }
    })();

    return () => {
      active = false;
    };
  }, [slugParam, nasaIdOverride, enabled, reloadKey]);

  return { ...state, reload };
}
