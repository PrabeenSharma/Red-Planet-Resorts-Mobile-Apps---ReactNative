export const WP_BASE_URL = 'https://trip.redplanetresorts.com';

export const WP_REGISTER_URL =
  process.env.EXPO_PUBLIC_WP_REGISTER_URL ||
  `${WP_BASE_URL}/wp-json/custom/v1/register-user`;

// Google Apps Script Web App "/exec" URL (see backend/google-apps-script/Code.gs).
export const GOOGLE_SCRIPT_URL =
  process.env.EXPO_PUBLIC_GOOGLE_SCRIPT_URL || '';

// WordPress mission page shown to users without a ticket.
export const FREE_DASHBOARD_SLUG =
  process.env.EXPO_PUBLIC_FREE_DASHBOARD_SLUG || 'home';

export const BUY_TICKET_URL = 'https://redplanetresorts.com/pages/plan-your-trip';

// Mission Control Hub routes that require a scanned ticket.
export const TICKET_ONLY_ROUTES = [
  '/dashboard/DistanceProgressIndicator',
  '/dashboard/CommunicationMetrics',
  '/dashboard/WeeklyScheduleSnapshot',
] as const;

export const isTicketOnlyRoute = (route: string) =>
  (TICKET_ONLY_ROUTES as readonly string[]).includes(route);

// Passenger app API (WordPress plugin: mission-passengers, "App API Key" screen).
// Read-only. The key is sent in the X-API-Key header, never in the URL.
export const MP_API_BASE = `${WP_BASE_URL}/wp-json/mission-passengers/v1/app`;
export const MP_API_KEY =
  process.env.EXPO_PUBLIC_MP_API_KEY || '6b6e7442b9b8590c56d8bfe15b789084667a1e38';

// WordPress email-code (OTP) endpoints (backend/wordpress/rpr-otp.php).
export const OTP_REQUEST_URL = `${WP_BASE_URL}/wp-json/rpr/v1/otp/request`;
export const OTP_VERIFY_URL = `${WP_BASE_URL}/wp-json/rpr/v1/otp/verify`;
