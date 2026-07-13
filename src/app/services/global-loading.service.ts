import { Injectable, computed, signal } from '@angular/core';

// Shared, signals-based hub for the application-wide loading overlay.
// Any screen or service can turn the global indicator on and off.
// A pending counter keeps overlapping loads correct: the overlay stays
// up until every show() has been matched by a hide().
@Injectable({ providedIn: 'root' })
export class GlobalLoadingService {
  private readonly pendingCount = signal(0);

  readonly loading = computed(() => this.pendingCount() > 0);

  show() {
    this.pendingCount.update((count) => count + 1);
  }

  hide() {
    this.pendingCount.update((count) => Math.max(0, count - 1));
  }

  reset() {
    this.pendingCount.set(0);
  }
}
