// Internal user record as it is stored in the (in-memory) database. It includes
// the Argon2id password hash and must never be sent to the client. Expose only
// the `UserProfile` derived from it.
export type User = {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string;
};
