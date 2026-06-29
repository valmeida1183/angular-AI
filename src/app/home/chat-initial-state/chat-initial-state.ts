import { Component, output } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { ChatInput } from '../chat-input/chat-input';

@Component({
  selector: 'chat-initial-state',
  imports: [NgOptimizedImage, ChatInput],
  templateUrl: './chat-initial-state.html',
  styleUrl: './chat-initial-state.scss',
})
export class ChatInitialState {
  readonly messageSent = output<string>();
}
