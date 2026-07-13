import { HttpInterceptorFn } from '@angular/common/http';
import { AUTH_TOKEN_STORAGE_KEY } from './storage-keys';

// Requests to the backend all start with this prefix. Scoping the header to
// these requests avoids ever leaking the JWT to any third-party host.
const API_URL_PREFIX = '/api';

// Global HTTP interceptor that attaches the stored JWT as a Bearer token on the
// Authorization header of every backend request, so the server can validate the
// caller. Requests made before sign-in (no stored token) and any non-backend
// requests are passed through unchanged.
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const token = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);

  if (!token || !request.url.startsWith(API_URL_PREFIX)) {
    return next(request);
  }

  const authenticatedRequest = request.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
  });

  return next(authenticatedRequest);
};
