import { Component, computed, signal } from '@angular/core';
import { SideNav } from './side-nav/side-nav';
import { ChatInitialState } from './chat-initial-state/chat-initial-state';
import { ConversationThread } from './conversation-thread/conversation-thread';
import { Conversation } from '../model/conversation.model';
import { ChatMessage } from '../model/chat-message.model';
import { MOCK_CONVERSATIONS } from './mock-conversations';

@Component({
  selector: 'home',
  imports: [SideNav, ChatInitialState, ConversationThread],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  protected readonly conversations = signal<Conversation[]>(MOCK_CONVERSATIONS);
  protected readonly activeConversationId = signal<string | null>(null);
  // Start collapsed on small screens so the chat is not squeezed by the panel.
  protected readonly sidebarCollapsed = signal(this.isSmallScreen());
  protected readonly loading = signal(false);

  protected readonly activeConversation = computed(() => {
    const id = this.activeConversationId();
    return this.conversations().find((conversation) => conversation.id === id) ?? null;
  });

  toggleSidebar() {
    this.sidebarCollapsed.update((collapsed) => !collapsed);
  }

  startNewChat() {
    this.activeConversationId.set(null);
    this.loading.set(false);
  }

  selectConversation(conversationId: string) {
    this.activeConversationId.set(conversationId);
    this.loading.set(false);
  }

  logout() {
    // Visual-only: backend wiring is handled in a later lesson.
  }

  private isSmallScreen() {
    return typeof window !== 'undefined' && window.innerWidth < 768;
  }

  sendMessage(text: string) {
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
    };

    const currentId = this.activeConversationId();

    if (currentId) {
      this.conversations.update((conversations) =>
        conversations.map((conversation) =>
          conversation.id === currentId
            ? { ...conversation, messages: [...conversation.messages, userMessage] }
            : conversation,
        ),
      );
    } else {
      const newConversation: Conversation = {
        id: crypto.randomUUID(),
        title: text,
        messages: [userMessage],
      };
      this.conversations.update((conversations) => [newConversation, ...conversations]);
      this.activeConversationId.set(newConversation.id);
    }

    // No backend yet: just show the "waiting for reply" indicator.
    this.loading.set(true);
  }
}
