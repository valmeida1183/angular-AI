// Local storage keys shared by the auth and user profile services. The auth
// service writes both entries on sign-in; the user profile service reads the
// profile back. Keeping the keys here avoids duplicating the literals and lets
// both sides stay in sync without depending on each other.
export const AUTH_TOKEN_STORAGE_KEY = 'auth-token';
export const USER_PROFILE_STORAGE_KEY = 'user-profile';
