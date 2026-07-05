import { ChatMessage } from './chat-message.model';

export type Conversation = {
  id: string;
  promptId: string;
  title: string;
  messages: ChatMessage[];
};
