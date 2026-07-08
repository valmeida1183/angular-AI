import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { ConversationSummary } from '../model/conversation-summary.model';
import { Conversation } from '../model/conversation.model';

@Injectable({ providedIn: 'root' })
export class ChatHistoryService {
  private readonly http = inject(HttpClient);

  async getAllConversations() {
    return firstValueFrom(
      this.http.get<ConversationSummary[]>('/api/get-chat-history'),
    );
  }

  async getConversationById(conversationId: string) {
    return firstValueFrom(
      this.http.get<Conversation>(`/api/get-chat-conversation/${conversationId}`),
    );
  }
}
