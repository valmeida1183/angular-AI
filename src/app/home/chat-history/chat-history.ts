import { Component, input, output } from '@angular/core';
import { Conversation } from '../../model/conversation.model';

@Component({
  selector: 'chat-history',
  template: `
    <div class="chat-history">
      <h2 class="section-label">Recent</h2>
      <ul class="conversation-list">
        @for (conversation of conversations(); track conversation.id) {
          <li>
            <button
              type="button"
              class="conversation-item"
              [class.active]="conversation.id === activeConversationId()"
              [attr.aria-current]="conversation.id === activeConversationId() ? 'true' : null"
              (click)="selectConversation.emit(conversation.id)">
              {{ conversation.title }}
            </button>
          </li>
        }
      </ul>
    </div>
  `,
  styleUrl: './chat-history.scss',
})
export class ChatHistory {
  readonly conversations = input.required<Conversation[]>();
  readonly activeConversationId = input<string | null>(null);

  readonly selectConversation = output<string>();
}
