import { NextFunction, Request, Response } from 'express';
import { users } from '../db/db-data';
import { verifyAuthToken } from './jwt';

// Express `Request` is augmented here (rather than in a standalone `.d.ts`) so the
// declaration is guaranteed to be part of the server's compilation. `interface`
// is required: declaration merging only works with interfaces, so this is a
// deliberate exception to the "prefer type over interface" rule.
declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

const BEARER_PREFIX = 'Bearer ';

// A single, generic message for every authentication failure, so we never reveal
// whether the token was absent, malformed, expired, or pointed at a user that no
// longer exists.
const UNAUTHENTICATED_MESSAGE = 'Authentication required';

// Guards protected routes. It requires a valid, non-expired Bearer JWT and that
// the user it identifies still exists, then exposes that user's id on
// `request.userId` for downstream handlers. Any failure short-circuits with a
// generic 401; only on success is `next()` called.
export function authenticate(request: Request, response: Response, next: NextFunction) {
  const header = request.headers.authorization;

  if (!header || !header.startsWith(BEARER_PREFIX)) {
    response.status(401).json({ message: UNAUTHENTICATED_MESSAGE });
    return;
  }

  const token = header.slice(BEARER_PREFIX.length).trim();

  let userId: string;

  try {
    userId = verifyAuthToken(token);
  } catch (error) {
    request.log.info({ error }, 'Rejected request with an invalid token');
    response.status(401).json({ message: UNAUTHENTICATED_MESSAGE });
    return;
  }

  const user = users.find((candidate) => candidate.id === userId);

  if (!user) {
    request.log.info({ userId }, 'Token references a user that no longer exists');
    response.status(401).json({ message: UNAUTHENTICATED_MESSAGE });
    return;
  }

  request.userId = user.id;

  next();
}
