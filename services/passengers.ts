import { PASSENGERS_URL, WP_BASE_URL } from '@/constants/config';

export type Passenger = {
  id: number;
  trip_id: number;
  mission: string;
  launch_date: string;
  return_date: string;
  trip_status: string;
  points_earned: number;
  total_points: number;
  nasa_id: string;
  first_name: string;
  last_name: string;
  birthday: string;
  gift_ticket: string;
  email: string;
  tier: string;
  city: string;
  state: string;
  country: string;
  nft_minted: string;
  adjustment: number;
  call_sign: string;
  instagram_handle: string;
  discord_username: string;
  platform: string;
};

// "Mission 001006", "mission  001006 " -> "001006"
export const normalizeMission = (value: string) =>
  (value || '')
    .toLowerCase()
    .replace(/mission/g, '')
    .replace(/\s+/g, '')
    .trim();

export const normalizeNasaId = (value: string) =>
  (value || '').trim().toUpperCase();

async function getJson(url: string) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(data?.message || `Server error (${res.status})`);
    }
    return data;
  } catch (e: any) {
    if (e?.name === 'AbortError') throw new Error('Request timed out.');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

/** Ticket slug -> mission code (ACF field on the WP page), e.g. "Mission 001006" */
export async function fetchMissionCodeBySlug(slug: string): Promise<string> {
  const data = await getJson(
    `${WP_BASE_URL}/wp-json/wp/v2/pages?slug=${encodeURIComponent(slug)}`
  );
  const code = data?.[0]?.acf?.mission_code;
  if (!code) throw new Error('Mission not found for this ticket.');
  return String(code);
}

/** All passengers of one mission. */
export async function fetchMissionPassengers(
  missionCode: string
): Promise<Passenger[]> {
  const list = await getJson(PASSENGERS_URL);
  if (!Array.isArray(list)) {
    throw new Error(list?.message || 'Invalid passengers response.');
  }
  const wanted = normalizeMission(missionCode);
  return list.filter((p: Passenger) => normalizeMission(p.mission) === wanted);
}

/** Passenger of that mission whose NASA ID matches, or null. */
export function findPassenger(
  passengers: Passenger[],
  nasaId: string
): Passenger | null {
  const id = normalizeNasaId(nasaId);
  if (!id) return null;
  return passengers.find((p) => normalizeNasaId(p.nasa_id) === id) || null;
}
