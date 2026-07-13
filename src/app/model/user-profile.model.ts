// Public-facing view of the signed-in user, as returned by the sign-in endpoint.
// This is the shape we keep in the UserProfileService and persist to local
// storage; it never contains secrets like the password hash.
export type UserProfile = {
  id: string;
  email: string;
  fullName: string;
};
