import { Component, input } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';

// Reusable, presentational loading indicator. Drop it anywhere a
// spinner is needed and drive its visibility from the parent.
@Component({
  selector: 'loading-indicator',
  imports: [NgOptimizedImage],
  templateUrl: './loading-indicator.html',
  styleUrl: './loading-indicator.scss',
  host: {
    role: 'status',
    'aria-live': 'polite',
  },
})
export class LoadingIndicator {
  // Rendered spinner size in pixels (square).
  readonly size = input(48);

  // Text announced to screen readers and, unless hidden, shown next to the spinner.
  readonly label = input('Loading…');

  // Keep the label available to assistive tech but hide it visually.
  readonly hideLabel = input(false);
}
