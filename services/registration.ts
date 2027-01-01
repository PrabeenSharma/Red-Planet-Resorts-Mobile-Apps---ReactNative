
import {
  GOOGLE_SCRIPT_URL,
  WP_BASE_URL,
  WP_REGISTER_URL,
} from '@/constants/config';
import { updatePassengerAccount } from '@/services/passengers';

// --------------------------------------------------
// TYPES
// --------------------------------------------------

export type RegistrationPayload = {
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
};

export type EmailCheckResponse = {
  success: boolean;
  exists: boolean;
  registered: boolean;
  message?: string;
};

type ApiResponse = {
  success?: boolean;
  exists?: boolean;
  registered?: boolean;
  is_registered?: boolean;
  message?: string;
  data?: any;
  [key: string]: any;
};

// --------------------------------------------------
// CONSTANTS
// --------------------------------------------------

export const EMAIL_REGEX =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const REQUEST_TIMEOUT = 20000;

const CHECK_EMAIL_URL =
  `${WP_BASE_URL}/wp-json/custom/v1/check-registration`;

const ACCOUNT_UPDATE_URL =
  `${WP_BASE_URL}/wp-json/custom/v1/account-update`;

// --------------------------------------------------
// COMMON API REQUEST
// --------------------------------------------------

async function fetchJson(
  url: string,
  options: RequestInit = {}
): Promise<ApiResponse> {

  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, REQUEST_TIMEOUT);

  try {

    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });

    const responseText = await response.text();

    let data: ApiResponse = {};

    try {
      data = responseText
        ? JSON.parse(responseText)
        : {};
    } catch {
      throw new Error(
        'Invalid server response. Please try again.'
      );
    }

    if (!response.ok) {

      throw new Error(
        data?.message ||
        `Server error (${response.status}). Please try again.`
      );

    }

    return data;

  } catch (error: any) {

    if (error?.name === 'AbortError') {
      throw new Error(
        'Request timed out. Please check your internet connection.'
      );
    }

    if (error instanceof TypeError) {
      throw new Error(
        'Unable to connect to the server. Please check your internet connection.'
      );
    }

    throw error;

  } finally {

    clearTimeout(timeout);

  }
}

// --------------------------------------------------
// VALIDATE NASA ID
// --------------------------------------------------

export async function validateNasaId(
  nasaId: string
): Promise<boolean> {

  const normalizedId = nasaId
    .trim()
    .toUpperCase();

  if (!normalizedId) {
    return false;
  }

  if (!GOOGLE_SCRIPT_URL) {
    throw new Error(
      'NASA ID verification service is not configured.'
    );
  }

  const url =
    `${GOOGLE_SCRIPT_URL}?action=validateNasaId&nasaId=${encodeURIComponent(normalizedId)}`;

  const data = await fetchJson(url, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return (
    data?.success === true &&
    (
      data?.valid === true ||
      data?.exists === true
    )
  );
}

// --------------------------------------------------
// CHECK REGISTERED EMAIL
// --------------------------------------------------

export async function checkRegisteredEmail(
  email: string
): Promise<EmailCheckResponse> {

  const normalizedEmail = email
    .trim()
    .toLowerCase();

  if (!normalizedEmail) {
    throw new Error('Email address is required.');
  }

  if (!EMAIL_REGEX.test(normalizedEmail)) {
    throw new Error('Please enter a valid email address.');
  }

  const data = await fetchJson(CHECK_EMAIL_URL, {

    method: 'POST',

    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },

    body: JSON.stringify({
      email: normalizedEmail,
    }),

  });

  if (data?.success !== true) {
    throw new Error(
      data?.message ||
      'Unable to check registered email.'
    );
  }

  const responseData = data?.data || data;

  const isRegistered =
    responseData?.exists === true ||
    responseData?.registered === true ||
    responseData?.is_registered === true;

  return {
    success: true,
    exists: isRegistered,
    registered: isRegistered,
    message: data?.message,
  };
}

// --------------------------------------------------
// SUBMIT REGISTRATION TO WORDPRESS
// --------------------------------------------------

async function submitToWordPress(
  payload: RegistrationPayload
): Promise<ApiResponse> {

  const body = {

    first_name: payload.firstName.trim(),

    last_name: payload.lastName.trim(),

    call_sign: payload.callSign.trim(),

    city: payload.city.trim(),

    state: payload.state.trim(),

    country: payload.country.trim(),

    email: payload.email.trim().toLowerCase(),

    nasa_id: payload.nasaId.trim().toUpperCase(),

    instagram_handle: payload.instagramHandle
      .trim()
      .replace(/^@/, ''),

    discord_username: payload.discordUsername.trim(),

    platform: 'app',

  };

  const data = await fetchJson(WP_REGISTER_URL, {

    method: 'POST',

    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },

    body: JSON.stringify(body),

  });

  if (data?.success !== true) {

    throw new Error(
      data?.message ||
      'Registration failed. Please try again.'
    );

  }

  return data;
}

// --------------------------------------------------
// MAIN REGISTRATION FUNCTION
// --------------------------------------------------

export async function submitRegistration(
  payload: RegistrationPayload
): Promise<ApiResponse> {

  const normalizedPayload: RegistrationPayload = {

    ...payload,

    firstName: payload.firstName.trim(),

    lastName: payload.lastName.trim(),

    callSign: payload.callSign.trim(),

    city: payload.city.trim(),

    state: payload.state.trim(),

    country: payload.country.trim(),

    email: payload.email.trim().toLowerCase(),

    nasaId: payload.nasaId.trim().toUpperCase(),

    instagramHandle: payload.instagramHandle
      .trim()
      .replace(/^@/, ''),

    discordUsername: payload.discordUsername.trim(),

  };

  // Validate email
  if (!EMAIL_REGEX.test(normalizedPayload.email)) {
    throw new Error('Please enter a valid email address.');
  }

  // STEP 1: Check existing registration
  const emailCheck = await checkRegisteredEmail(
    normalizedPayload.email
  );

  // STEP 2: Stop duplicate registration
  if (emailCheck.exists || emailCheck.registered) {

    throw new Error(
      'This email is already registered. Please login with your existing account.'
    );

  }

  // STEP 3: Submit to WordPress
  const result = await submitToWordPress(
    normalizedPayload
  );

  return result;
}

// --------------------------------------------------
// UPDATE EXISTING ACCOUNT
// --------------------------------------------------


export type CurrentIdentity = {
  currentEmail: string;
  currentCallSign: string;
  currentNasaId: string;
};



export async function updateRegistration(
  current: CurrentIdentity,
  payload: RegistrationPayload
): Promise<ApiResponse> {
  // 1) Passenger table (Mission Passengers plugin) - the source of the login data.
  // A free user has no NASA ID yet, so there is no passenger row to update
  // (the plugin rejects an empty current_nasa_id).
  const status = current?.currentNasaId
    ? await updatePassengerAccount({
      currentEmail: current?.currentEmail || '',
      currentNasaId: current?.currentNasaId || '',
      firstName: (payload.firstName || '').trim(),
      lastName: (payload.lastName || '').trim(),
      callSign: (payload.callSign || '').trim(),
      city: (payload.city || '').trim(),
      state: (payload.state || '').trim(),
      country: (payload.country || '').trim(),
      email: payload.email || '',
      nasaId: payload.nasaId || '',
      instagramHandle: (payload.instagramHandle || '').trim().replace(/^@/, ''),
      discordUsername: (payload.discordUsername || '').trim(),
      birthDate: payload.birthDate || '',
    })
    : 'not_found';
  if (status === 'ok') return { success: true };

  // 2) Not a passenger-table user: keep the existing registration update.
  const body = {
    current_email: (current?.currentEmail || '').trim().toLowerCase(),
    current_call_sign: (current?.currentCallSign || '').trim(),
    current_nasa_id: (current?.currentNasaId || '').trim().toUpperCase(),

    first_name: (payload.firstName || '').trim(),
    last_name: (payload.lastName || '').trim(),
    call_sign: (payload.callSign || '').trim(),
    city: (payload.city || '').trim(),
    state: (payload.state || '').trim(),
    country: (payload.country || '').trim(),
    email: (payload.email || '').trim().toLowerCase(),
    nasa_id: (payload.nasaId || '').trim().toUpperCase(),
    instagram_handle: (payload.instagramHandle || '').trim().replace(/^@/, ''),
    discord_username: (payload.discordUsername || '').trim(),
    birthday: payload.birthDate || '',
    platform: 'app',
  };

  const data = await fetchJson(ACCOUNT_UPDATE_URL, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (data?.success !== true) {
    throw new Error(data?.message || 'Unable to update your account.');
  }

  return data;
}
