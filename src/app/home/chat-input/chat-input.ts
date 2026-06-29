import { Component, computed, input, output, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';

@Component({
  selector: 'chat-input',
  imports: [FormField],
  templateUrl: './chat-input.html',
  styleUrl: './chat-input.scss',
})
export class ChatInput {
  readonly placeholder = input('Ask anything...');
  readonly showDisclaimer = input(false);

  readonly send = output<string>();

  protected readonly model = signal({ message: '' });
  protected readonly chatForm = form(this.model);

  protected readonly canSend = computed(() => this.chatForm.message().value().trim().length > 0);

  onSubmit(event: Event) {
    event.preventDefault();
    const text = this.chatForm.message().value().trim();
    if (!text) {
      return;
    }
    this.send.emit(text);
    this.chatForm.message().value.set('');
  }
}
