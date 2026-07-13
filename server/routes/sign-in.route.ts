import { Request, Response } from 'express';
import { users } from '../db/db-data';
import { verifyPassword, verifyAgainstDummyHash } from '../auth/password';
import { signAuthToken } from '../auth/jwt';
import { UserProfile } from '../model/user-profile.model';
import { delay } from '../util/delay';

const MAX_EMAIL_LENGTH = 320;
const MAX_PASSWORD_LENGTH = 256;

// Small artificial delay so the frontend loading indicator is visible during
// development. Authentication is fast against the in-memory store otherwise.
const AUTH_DELAY_MS = 1000;

// A single, generic message returned for every authentication failure. Using the
// same message (and status) for "unknown email" and "wrong password" avoids
// leaking which accounts exist (user enumeration).
const INVALID_CREDENTIALS_MESSAGE = 'Invalid email or password';

// Authenticates a user from an email and password. On success it returns a signed
// HS256 JWT together with the public user profile; on any failure it returns a
// generic 401. Note this endpoint validates only the presence and shape of the
// credentials, never password strength: strength rules belong to sign-up, and
// enforcing them here would wrongly reject otherwise valid stored credentials.
export async function signIn(request: Request, response: Response) {
  await delay(AUTH_DELAY_MS);

  const { email, password } = request.body ?? {};

  if (typeof email !== 'string' || typeof password !== 'string') {
    response.status(400).json({ message: 'email and password are required' });
    return;
  }

  if (
    email.length === 0 ||
    email.length > MAX_EMAIL_LENGTH ||
    password.length === 0 ||
    password.length > MAX_PASSWORD_LENGTH
  ) {
    response.status(400).json({ message: 'email and password are required' });
    return;
  }

  // Email addresses are not case sensitive, so match case-insensitively.
  const normalizedEmail = email.trim().toLowerCase();
  const user = users.find((candidate) => candidate.email.toLowerCase() === normalizedEmail);

  // When the email is unknown we still run a verification against a dummy hash so
  // that both branches take comparable time (timing side-channel mitigation).
  const passwordMatches = user
    ? await verifyPassword(user.passwordHash, password)
    : await verifyAgainstDummyHash(password);

  if (!user || !passwordMatches) {
    request.log.info({ email }, 'Failed sign-in attempt');
    response.status(401).json({ message: INVALID_CREDENTIALS_MESSAGE });
    return;
  }

  const token = signAuthToken(user);

  const profile: UserProfile = {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
  };

  request.log.info({ userId: user.id }, 'User signed in');

  response.json({ token, user: profile });
}
