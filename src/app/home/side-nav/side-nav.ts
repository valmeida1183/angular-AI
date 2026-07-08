import { Component, input, output } from '@angular/core';
import { ConversationSummary } from '../../model/conversation-summary.model';
import { ChatHistory } from '../chat-history/chat-history';

@Component({
  selector: 'side-nav',
  imports: [ChatHistory],
  templateUrl: './side-nav.html',
  styleUrl: './side-nav.scss',
})
export class SideNav {
  readonly collapsed = input.required<boolean>();
  readonly conversations = input.required<ConversationSummary[]>();
  readonly activeConversationId = input<string | null>(null);

  readonly toggleCollapsed = output<void>();
  readonly newChat = output<void>();
  readonly selectConversation = output<string>();
  readonly logout = output<void>();
}
