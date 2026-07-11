import argon2 from 'argon2';

// Password hashing/verification built on Argon2id, the algorithm recommended by
// the OWASP Password Storage Cheat Sheet. The parameters below match the OWASP
// baseline configuration (19 MiB of memory, 2 iterations, 1 degree of
// parallelism); Argon2 handles per-hash salting internally, so each hash embeds
// its own random salt.
const HASH_OPTIONS: argon2.Options = {
  type: argon2.argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
};

// A throwaway valid Argon2id hash used to perform a "dummy" verification when no
// user matches the supplied email. Running a verify in that case as well keeps
// the response time roughly constant whether or not the account exists, which
// mitigates username-enumeration via timing side channels.
const DUMMY_PASSWORD_HASH =
  '$argon2id$v=19$m=19456,t=2,p=1$cQsgupEh7sR7Udww17CeOA$hH6tUrZwLRdytSg6dw6Oi4u0ORiRLnCoYhTZXXpmpgc';

// Hashes a plaintext password with the OWASP-recommended Argon2id parameters.
// Used when creating or updating credentials.
export async function hashPassword(plainPassword: string) {
  return argon2.hash(plainPassword, HASH_OPTIONS);
}

// Verifies a plaintext password against a stored Argon2id hash. Returns false
// (never throws) if the hash is malformed or verification fails.
export async function verifyPassword(passwordHash: string, plainPassword: string) {
  try {
    return await argon2.verify(passwordHash, plainPassword);
  } catch {
    return false;
  }
}

// Performs a verification against a constant dummy hash and always returns false.
// Call this on the "user not found" branch so both branches do comparable work.
export async function verifyAgainstDummyHash(plainPassword: string) {
  await verifyPassword(DUMMY_PASSWORD_HASH, plainPassword);
  return false;
}
