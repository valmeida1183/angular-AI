// Public-facing view of a user. This is the only user shape returned to the
// client: it deliberately omits the password hash and any other secret fields.
export type UserProfile = {
  id: string;
  email: string;
  fullName: string;
};
