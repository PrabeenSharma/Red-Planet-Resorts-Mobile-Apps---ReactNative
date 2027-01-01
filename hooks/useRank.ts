import { useEffect, useState } from 'react';

import { fetchPassengerRank, Passenger } from '@/services/passengers';

/** Loads the rank only while it is on screen. */
export function useRank(passenger: Passenger | null | undefined, enabled: boolean) {
  const [rank, setRank] = useState('');

  useEffect(() => {
    let active = true;
    setRank('');
    if (!enabled || !passenger) return;
    fetchPassengerRank(passenger)
      .then((r) => active && setRank(r ? `${r.rank} of ${r.total}` : ''))
      .catch((e) => console.log('Rank failed', e));
    return () => {
      active = false;
    };
  }, [passenger, enabled]);

  return rank;
}
