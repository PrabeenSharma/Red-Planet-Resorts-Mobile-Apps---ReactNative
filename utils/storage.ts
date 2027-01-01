import AsyncStorage from '@react-native-async-storage/async-storage';

const SLUG_KEY = 'scanned_slug';
const NOTIFICATIONS_KEY = 'notifications_enabled';

export async function saveScannedSlug(slug: string): Promise<void> {
  try {
    await AsyncStorage.setItem(SLUG_KEY, slug);
  } catch (err) {
    console.log('Failed to save slug', err);
  }
}

export async function getScannedSlug(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(SLUG_KEY);
  } catch (err) {
    console.log('Failed to read slug', err);
    return null;
  }
}

export async function clearScannedSlug(): Promise<void> {
  try {
    await AsyncStorage.removeItem(SLUG_KEY);
  } catch (err) {
    console.log('Failed to clear slug', err);
  }
}

export async function saveNotificationsEnabled(enabled: boolean): Promise<void> {
  try {
    await AsyncStorage.setItem(NOTIFICATIONS_KEY, enabled ? 'yes' : 'no');
  } catch (err) {
    console.log('Failed to save notifications preference', err);
  }
}

export async function getNotificationsEnabled(): Promise<boolean | null> {
  try {
    const value = await AsyncStorage.getItem(NOTIFICATIONS_KEY);
    if (value === null) return null;
    return value === 'yes';
  } catch (err) {
    console.log('Failed to read notifications preference', err);
    return null;
  }
}

export async function clearNotificationsEnabled(): Promise<void> {
  try {
    await AsyncStorage.removeItem(NOTIFICATIONS_KEY);
  } catch (err) {
    console.log('Failed to clear notifications preference', err);
  }
}

export async function clearAllScanData(): Promise<void> {
  await Promise.all([clearScannedSlug(), clearNotificationsEnabled()]);
}

// Logout: wipe everything stored locally (slug, notifications, registration,
// free access, trip assignment) so the app starts the whole flow from scratch.
export async function clearAllStorage(): Promise<void> {
  try {
    await AsyncStorage.clear();
  } catch (err) {
    console.log('Failed to clear storage', err);
  }
}

const REGISTRATION_KEY = 'user_registration';
const FREE_ACCESS_KEY = 'free_access';

export type Registration = {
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
  birthDate?: string;
  registeredAt?: string;
};

export async function saveRegistration(data: Registration): Promise<void> {
  try {
    await AsyncStorage.setItem(REGISTRATION_KEY, JSON.stringify(data));
  } catch (err) {
    console.log('Failed to save registration', err);
  }
}

export async function getRegistration(): Promise<Registration | null> {
  try {
    const value = await AsyncStorage.getItem(REGISTRATION_KEY);
    return value ? (JSON.parse(value) as Registration) : null;
  } catch (err) {
    console.log('Failed to read registration', err);
    return null;
  }
}

export async function saveFreeAccess(enabled: boolean): Promise<void> {
  try {
    if (enabled) {
      await AsyncStorage.setItem(FREE_ACCESS_KEY, 'yes');
    } else {
      await AsyncStorage.removeItem(FREE_ACCESS_KEY);
    }
  } catch (err) {
    console.log('Failed to save free access', err);
  }
}

export async function getFreeAccess(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(FREE_ACCESS_KEY)) === 'yes';
  } catch (err) {
    console.log('Failed to read free access', err);
    return false;
  }
}

// Trip (mission) that the logged-in / registered person is assigned to.
const TRIP_KEY = 'trip_assignment';

export type TripAssignment = { mission: string; slug: string };

export async function saveTripAssignment(data: TripAssignment): Promise<void> {
  try {
    await AsyncStorage.setItem(TRIP_KEY, JSON.stringify(data));
  } catch (err) {
    console.log('Failed to save trip assignment', err);
  }
}

export async function getTripAssignment(): Promise<TripAssignment | null> {
  try {
    const value = await AsyncStorage.getItem(TRIP_KEY);
    return value ? (JSON.parse(value) as TripAssignment) : null;
  } catch (err) {
    console.log('Failed to read trip assignment', err);
    return null;
  }
}