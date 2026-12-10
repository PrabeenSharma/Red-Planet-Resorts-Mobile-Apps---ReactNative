import { useCallback, useEffect, useState } from 'react';

import {
  fetchMissionCodeBySlug,
  findPassengerByEmailInMission,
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
 * Data of the person who logged in (by email).
 * - If a ticket was scanned: look in that mission first.
 * - Otherwise (or if not found there): any mission with that email.
 * - `nasaIdOverride`: manual lookup by a typed NASA ID.
 * - `enabled`: set false to skip loading until needed.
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
        const reg = await getRegistration();
        const email = reg?.email || '';
        const slug = slugParam || (await getScannedSlug()) || '';

        let scannedMission: string | null = null;
        let passenger: Passenger | null = null;
        let missionCount = 0;

        if (slug) {
          try {
            scannedMission = await fetchMissionCodeBySlug(slug);
            const list = await fetchMissionPassengers(scannedMission);
            missionCount = list.length;
            passenger = nasaIdOverride
              ? findPassenger(list, '', nasaIdOverride)
              : findPassenger(list, email, reg?.nasaId);
          } catch (e) {
            console.log('Mission lookup failed', e);
          }
        }

        if (!passenger && email && !nasaIdOverride) {
          passenger = await findPassengerByEmailInMission(
            email,
            scannedMission || undefined
          );
        }

        if (!active) return;
        setState({
          loading: false,
          error: null,
          missionCode: passenger?.mission || scannedMission,
          passenger,
          missionCount,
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
