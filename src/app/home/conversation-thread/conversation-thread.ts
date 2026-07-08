import { Component, ElementRef, afterRenderEffect, input, output, viewChild } from '@angular/core';
import { Conversation } from '../../model/conversation.model';
import { ChatInput } from '../chat-input/chat-input';

@Component({
  selector: 'conversation-thread',
  imports: [ChatInput],
  templateUrl: './conversation-thread.html',
  styleUrl: './conversation-thread.scss',
})
export class ConversationThread {
  readonly conversation = input.required<Conversation>();
  readonly loading = input(false);
  readonly messageSent = output<string>();

  private readonly scrollRegion = viewChild.required<ElementRef<HTMLElement>>('scrollRegion');

  constructor() {
    // Keep the thread pinned to the latest content. Whenever the conversation or
    // the loading indicator changes, scroll to the bottom after the DOM renders.
    // The height is read in the earlyRead phase and applied in the write phase to
    // avoid interleaving DOM reads and writes.
    afterRenderEffect({
      earlyRead: () => {
        // Track the conversation (a new object is emitted on every message) and
        // the loading flag, so this re-runs when new content is rendered.
        this.conversation();
        this.loading();
        return this.scrollRegion().nativeElement.scrollHeight;
      },
      write: (scrollHeight) => {
        this.scrollRegion().nativeElement.scrollTop = scrollHeight();
      },
    });
  }
}
