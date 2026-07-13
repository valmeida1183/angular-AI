import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
} from '@angular/router';
import { GlobalLoadingService } from '../../services/global-loading.service';
import { LoadingIndicator } from '../loading-indicator/loading-indicator';

// Application-wide loading overlay. It reads the shared GlobalLoadingService
// signal and additionally raises the overlay for the duration of every router
// transition. router.events is one of the Observable-based Angular APIs, so we
// subscribe to it (cleaned up automatically via takeUntilDestroyed).
@Component({
  selector: 'global-loading-indicator',
  imports: [LoadingIndicator],
  templateUrl: './global-loading-indicator.html',
  styleUrl: './global-loading-indicator.scss',
})
export class GlobalLoadingIndicator {
  private readonly router = inject(Router);
  private readonly globalLoadingService = inject(GlobalLoadingService);

  protected readonly loading = this.globalLoadingService.loading;

  constructor() {
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.globalLoadingService.show();
      } else if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError
      ) {
        // Every NavigationStart resolves into exactly one of these terminal
        // events, so the pending counter stays balanced and the overlay never
        // gets stuck on a cancelled navigation or a failed lazy chunk.
        this.globalLoadingService.hide();
      }
    });
  }
}
