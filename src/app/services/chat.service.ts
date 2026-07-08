import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { ChatReply } from '../model/chat-reply.model';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly http = inject(HttpClient);

  async startConversation(promptId: string, message: string) {
    return firstValueFrom(
      this.http.post<ChatReply>('/api/start-conversation', { promptId, message }),
    );
  }

  async continueConversation(conversationId: string, message: string) {
    return firstValueFrom(
      this.http.post<ChatReply>('/api/continue-conversation', { conversationId, message }),
    );
  }
}
