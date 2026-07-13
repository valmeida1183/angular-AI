import { Component, computed, inject } from '@angular/core';
import { UserMessagesService } from '../../services/user-messages.service';

@Component({
  selector: 'user-messages',
  templateUrl: './user-messages.html',
  styleUrl: './user-messages.scss',
})
export class UserMessages {
  private readonly userMessagesService = inject(UserMessagesService);

  // Errors and warnings are announced assertively.
  protected readonly alertMessages = computed(() =>
    this.userMessagesService
      .messages()
      .filter((message) => message.severity === 'error' || message.severity === 'warning'),
  );

  // Info and success messages are announced politely.
  protected readonly statusMessages = computed(() =>
    this.userMessagesService
      .messages()
      .filter((message) => message.severity === 'info' || message.severity === 'success'),
  );

  protected dismiss(messageId: string) {
    this.userMessagesService.dismiss(messageId);
  }
}
