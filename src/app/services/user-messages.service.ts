import { Injectable, signal } from '@angular/core';
import { UserMessage } from '../model/user-message.model';
import { UserMessageSeverity } from '../model/user-message-severity.model';

// Shared, signals-based hub any screen can use to show messages
// in the application-wide user messages bar.
@Injectable({ providedIn: 'root' })
export class UserMessagesService {
  private readonly userMessages = signal<UserMessage[]>([]);

  readonly messages = this.userMessages.asReadonly();

  showError(text: string) {
    return this.addMessage('error', text);
  }

  showWarning(text: string) {
    return this.addMessage('warning', text);
  }

  showInfo(text: string) {
    return this.addMessage('info', text);
  }

  showSuccess(text: string) {
    return this.addMessage('success', text);
  }

  dismiss(messageId: string) {
    this.userMessages.update((messages) =>
      messages.filter((message) => message.id !== messageId),
    );
  }

  clearAll() {
    this.userMessages.set([]);
  }

  private addMessage(severity: UserMessageSeverity, text: string) {
    const message: UserMessage = { id: crypto.randomUUID(), severity, text };
    this.userMessages.update((messages) => [...messages, message]);
    return message.id;
  }
}
