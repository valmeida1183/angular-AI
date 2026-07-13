import { randomUUID } from 'node:crypto';
import { Request, Response } from 'express';
import { users } from '../db/db-data';
import { hashPassword } from '../auth/password';
import { signAuthToken } from '../auth/jwt';
import { User } from '../model/user.model';
import { UserProfile } from '../model/user-profile.model';
import { delay } from '../util/delay';

const MAX_EMAIL_LENGTH = 320;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 256;

// Small artificial delay so the frontend loading indicator is visible during
// development. Account creation is fast against the in-memory store otherwise.
const AUTH_DELAY_MS = 1000;

// Pragmatic email shape check. Full RFC 5322 validation is intentionally avoided;
// this only rejects obviously malformed input (missing local part, "@", or domain).
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Creates a new user from an email and password and stores it in the in-memory
// database. Unlike sign-in, this endpoint DOES enforce password strength, since
// account creation is where such rules belong. On success it returns a signed
// HS256 JWT together with the public user profile, so the caller is immediately
// authenticated. The password is stored only as an Argon2id hash, never in plain
// text, and the hash is never returned to the client.
export async function signUp(request: Request, response: Response) {
  await delay(AUTH_DELAY_MS);

  const { email, password } = request.body ?? {};

  if (typeof email !== 'string' || typeof password !== 'string') {
    response.status(400).json({ message: 'email and password are required' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (normalizedEmail.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(normalizedEmail)) {
    response.status(400).json({ message: 'A valid email address is required' });
    return;
  }

  if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
    response.status(400).json({
      message: `Password must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters`,
    });
    return;
  }

  const emailAlreadyRegistered = users.some(
    (candidate) => candidate.email.toLowerCase() === normalizedEmail,
  );

  if (emailAlreadyRegistered) {
    request.log.info({ email: normalizedEmail }, 'Sign-up rejected: email already registered');
    response.status(409).json({ message: 'An account with this email already exists' });
    return;
  }

  const passwordHash = await hashPassword(password);

  const user: User = {
    id: randomUUID(),
    email: normalizedEmail,
    // No display name is collected at sign-up, so default it to the email's local
    // part. Users can be given a proper name later once profiles are editable.
    fullName: normalizedEmail.split('@')[0],
    passwordHash,
  };

  users.push(user);

  const token = signAuthToken(user);

  const profile: UserProfile = {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
  };

  request.log.info({ userId: user.id }, 'New user signed up');

  response.status(201).json({ token, user: profile });
}
