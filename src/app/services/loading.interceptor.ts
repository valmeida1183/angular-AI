import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { GlobalLoadingService } from './global-loading.service';
import { SKIP_LOADING } from './loading-http-context';

// Global HTTP interceptor that raises the shared global loading indicator for
// the duration of every HTTP request and lowers it again once the request
// settles — whether it succeeds, fails, or is cancelled. Requests that opt out
// via the SKIP_LOADING context token pass through untouched. Interceptors are an
// Observable-based Angular API, so finalize is the right tool here to guarantee
// a single hide() balances each show().
export const loadingInterceptor: HttpInterceptorFn = (request, next) => {
  if (request.context.get(SKIP_LOADING)) {
    return next(request);
  }

  const globalLoadingService = inject(GlobalLoadingService);
  globalLoadingService.show();

  return next(request).pipe(finalize(() => globalLoadingService.hide()));
};
