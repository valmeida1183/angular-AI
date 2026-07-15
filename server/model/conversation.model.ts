import { ChatMessage } from './chat-message.model';

export type Conversation = {
  id: string;
  userId: string;
  promptId: string;
  title: string;
  messages: ChatMessage[];
};
