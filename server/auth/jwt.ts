import jwt from 'jsonwebtoken';
import { User } from '../model/user.model';

// Signs authentication tokens as HS256 JWTs. The signing key is read from the
// JWT_SECRET environment variable; the process fails fast (as with the AI API
// key) if it is missing, rather than falling back to an insecure default.
const JWT_ALGORITHM = 'HS256';
const TOKEN_EXPIRATION = '1h';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }

  return secret;
}

// Issues a signed JWT for the given user. The payload carries only non-sensitive
// identity claims (subject + email); a JWT is signed, not encrypted, so the
// password hash and other secrets must never be placed in it.
export function signAuthToken(user: User) {
  return jwt.sign({ email: user.email }, getJwtSecret(), {
    algorithm: JWT_ALGORITHM,
    subject: user.id,
    expiresIn: TOKEN_EXPIRATION,
  });
}

// Verifies a token's signature and expiry and returns the user id carried in the
// `sub` claim. The allowed algorithm is pinned to HS256 so an attacker cannot
// downgrade the token (e.g. to `none`). Throws if the token is missing, invalid,
// expired, or does not carry a string subject.
export function verifyAuthToken(token: string) {
  const payload = jwt.verify(token, getJwtSecret(), {
    algorithms: [JWT_ALGORITHM],
  });

  if (typeof payload === 'string' || typeof payload.sub !== 'string') {
    throw new Error('Token is missing a valid subject claim');
  }

  return payload.sub;
}
