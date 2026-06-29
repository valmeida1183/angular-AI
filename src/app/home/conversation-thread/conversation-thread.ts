import { Component, input, output } from '@angular/core';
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
}
