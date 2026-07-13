import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { ChatReply } from '../model/chat-reply.model';
import { SKIP_LOADING } from './loading-http-context';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly http = inject(HttpClient);

  async startConversation(promptId: string, message: string) {
    return firstValueFrom(
      this.http.post<ChatReply>(
        '/api/start-conversation',
        { promptId, message },
        { context: this.withoutGlobalLoading() },
      ),
    );
  }

  async continueConversation(conversationId: string, message: string) {
    return firstValueFrom(
      this.http.post<ChatReply>(
        '/api/continue-conversation',
        { conversationId, message },
        { context: this.withoutGlobalLoading() },
      ),
    );
  }

  // Conversation requests show their own inline loading state in the chat thread,
  // so they opt out of the application-wide loading overlay.
  private withoutGlobalLoading() {
    return new HttpContext().set(SKIP_LOADING, true);
  }
}
