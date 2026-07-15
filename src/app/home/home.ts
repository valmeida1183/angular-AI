import { Component, computed, inject, linkedSignal, resource, signal } from '@angular/core';
import { Router } from '@angular/router';
import { SideNav } from './side-nav/side-nav';
import { ChatInitialState } from './chat-initial-state/chat-initial-state';
import { ConversationThread } from './conversation-thread/conversation-thread';
import { Conversation } from '../model/conversation.model';
import { ChatMessage } from '../model/chat-message.model';
import { ChatHistoryService } from '../services/chat-history.service';
import { ChatService } from '../services/chat.service';
import { AuthService } from '../services/auth.service';
import { UserProfileService } from '../services/user-profile.service';

@Component({
  selector: 'home',
  imports: [SideNav, ChatInitialState, ConversationThread],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly chatHistoryService = inject(ChatHistoryService);
  private readonly chatService = inject(ChatService);
  private readonly authService = inject(AuthService);
  private readonly userProfileService = inject(UserProfileService);
  private readonly router = inject(Router);

  // Identifies the server-side system prompt used to start new conversations.
  private readonly promptId = 'angular-expert';

  // Loads the chat history list for the side menu.
  private readonly conversationsResource = resource({
    loader: () => this.chatHistoryService.getAllConversations(),
  });

  // Loads the full thread of the selected conversation. A null id leaves the
  // loader idle (no request), which is the "no conversation open" state.
  protected readonly selectedConversationId = signal<string | null>(null);
  private readonly conversationResource = resource({
    params: () => this.selectedConversationId() ?? undefined,
    loader: ({ params }) => this.chatHistoryService.getConversationById(params),
  });

  // Guard every read with hasValue(): a resource's value() throws while it is in
  // an error state (e.g. a 401 from the backend). Reading it unguarded would throw
  // during change detection and leave the UI — including the global loading
  // overlay — frozen. hasValue() lets a failed load fall back cleanly to empty.
  protected readonly conversations = computed(() =>
    this.conversationsResource.hasValue() ? this.conversationsResource.value() : [],
  );

  // Follows the loaded conversation, but stays writable so sendMessage() can
  // optimistically append messages before the backend is wired up.
  protected readonly activeConversation = linkedSignal(() =>
    this.conversationResource.hasValue() ? this.conversationResource.value() : null,
  );

  protected readonly activeConversationId = computed(
    () => this.activeConversation()?.id ?? null,
  );

  // Start collapsed on small screens so the chat is not squeezed by the panel.
  protected readonly sidebarCollapsed = signal(this.isSmallScreen());
  protected readonly loading = signal(false);

  toggleSidebar() {
    this.sidebarCollapsed.update((collapsed) => !collapsed);
  }

  startNewChat() {
    this.selectedConversationId.set(null);
    this.activeConversation.set(null);
    this.loading.set(false);
  }

  selectConversation(conversationId: string) {
    this.loading.set(false);
    this.selectedConversationId.set(conversationId);
  }

  logout() {
    // Clear the persisted session (token + profile) and the in-memory profile,
    // then send the user back to the login page.
    this.authService.logout();
    this.userProfileService.clear();
    this.router.navigate(['/sign-in']);
  }

  private isSmallScreen() {
    return typeof window !== 'undefined' && window.innerWidth < 768;
  }

  async sendMessage(text: string) {
    const current = this.activeConversation();
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
    };

    // Show the user's message and the loading indicator right away. For a brand
    // new conversation this also flips the view from the empty state to the
    // thread, which is where the spinner lives.
    this.activeConversation.set(
      current
        ? { ...current, messages: [...current.messages, userMessage] }
        : { id: crypto.randomUUID(), title: text, messages: [userMessage] },
    );
    this.loading.set(true);

    try {
      const chatReply = current
        ? await this.chatService.continueConversation(current.id, text)
        : await this.chatService.startConversation(this.promptId, text);

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: chatReply.reply,
      };

      if (current) {
        this.activeConversation.set({
          ...current,
          messages: [...current.messages, userMessage, assistantMessage],
        });
      } else {
        const conversation: Conversation = {
          id: chatReply.conversationId,
          title: text,
          messages: [userMessage, assistantMessage],
        };
        this.activeConversation.set(conversation);
        this.conversationsResource.value.update((conversations) => [
          { id: conversation.id, title: conversation.title },
          ...(conversations ?? []),
        ]);
      }
    } catch (error) {
      console.error('Failed to get a reply from the assistant', error);
      // Roll back the optimistic message so the user can retry from a clean state.
      this.activeConversation.set(current);
    } finally {
      this.loading.set(false);
    }
  }
}
