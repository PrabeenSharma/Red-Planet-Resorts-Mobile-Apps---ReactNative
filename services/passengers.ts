import { MP_API_BASE, MP_API_KEY, WP_BASE_URL } from '@/constants/config';

// Fields other than mission/dates/status/points only exist if ticked in WP admin
// (Plugin -> App API Key -> "Information the app can read").
export type Passenger = {
  mission_name?: string;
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

async function getJson(url: string, auth = false) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    let res = await fetch(url, {
      headers: auth
        ? { Accept: 'application/json', Authorization: `Bearer ${MP_API_KEY}` }
        : { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (auth && res.status === 401) {
      // Some servers strip the Authorization header: retry once with ?api_key=.
      const sep = url.includes('?') ? '&' : '?';
      res = await fetch(`${url}${sep}api_key=${encodeURIComponent(MP_API_KEY)}`, {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
    }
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

const PAGE_SIZE = 500;

/** Walks every page of /app/passengers (optionally for one mission). */
async function fetchAppPassengers(missionCode?: string): Promise<Passenger[]> {
  const all: Passenger[] = [];
  for (let page = 1; page <= 20; page++) {
    const q =
      `per_page=${PAGE_SIZE}&page=${page}` +
      (missionCode ? `&mission=${encodeURIComponent(missionCode.trim())}` : '');
    const list = await getJson(`${MP_API_BASE}/passengers?${q}`, true);
    if (!Array.isArray(list)) {
      throw new Error(list?.message || 'Invalid passengers response.');
    }
    all.push(...list);
    if (list.length < PAGE_SIZE) break;
  }
  return all;
}

/** All passengers of one mission (mission = the ticket page's mission_code). */
export async function fetchMissionPassengers(
  missionCode: string
): Promise<Passenger[]> {
  const list = await fetchAppPassengers(missionCode);
  const wanted = normalizeMission(missionCode);
  // Safety net in case the server ignores the filter.
  return list.filter((p) => !p.mission || normalizeMission(p.mission) === wanted);
}

export const normalizeEmail = (v: string) => (v || '').trim().toLowerCase();

/** Passenger of that mission matching NASA ID (or, if none given, email). */
export function findPassenger(
  passengers: Passenger[],
  nasaId: string,
  email?: string
): Passenger | null {
  const id = normalizeNasaId(nasaId);
  if (id) {
    const hit = passengers.find((p) => normalizeNasaId(p.nasa_id) === id);
    if (hit) return hit;
  }
  const mail = normalizeEmail(email || '');
  if (mail) {
    return passengers.find((p) => normalizeEmail(p.email) === mail) || null;
  }
  return null;
}

/** Login helper: find a passenger anywhere in the list by email. */
export async function findPassengerByEmail(
  email: string
): Promise<Passenger | null> {
  const mail = normalizeEmail(email);
  if (!mail) return null;
  const all = await fetchAppPassengers();
  return all.find((p) => normalizeEmail(p.email) === mail) || null;
}

export type AccountUpdateInput = {
  currentEmail: string;
  currentNasaId: string;
  firstName: string;
  lastName: string;
  callSign: string;
  city: string;
  state: string;
  country: string;
  email: string;
  nasaId: string;
  instagramHandle: string;
  discordUsername: string;
};

/**
 * Updates the passenger row in WordPress.
 * Returns 'ok', or 'not_found' when this email/NASA ID is not in the passenger
 * table (caller can then use the legacy registration update). Throws otherwise.
 */
export async function updatePassengerAccount(
  input: AccountUpdateInput
): Promise<'ok' | 'not_found'> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(`${MP_API_BASE}/account`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${MP_API_KEY}`,
      },
      body: JSON.stringify({
        current_email: input.currentEmail.trim().toLowerCase(),
        current_nasa_id: input.currentNasaId.trim().toUpperCase(),
        first_name: input.firstName,
        last_name: input.lastName,
        call_sign: input.callSign,
        city: input.city,
        state: input.state,
        country: input.country,
        email: input.email.trim().toLowerCase(),
        nasa_id: input.nasaId.trim().toUpperCase(),
        instagram_handle: input.instagramHandle,
        discord_username: input.discordUsername,
      }),
      signal: controller.signal,
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.success) return 'ok';
    // 404 with our code = not a passenger; 404 rest_no_route = endpoint not installed.
    if (res.status === 404) return 'not_found';
    throw new Error(data?.message || `Server error (${res.status}).`);
  } catch (e: any) {
    if (e?.name === 'AbortError') throw new Error('Request timed out.');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
