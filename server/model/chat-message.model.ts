import { ChatRole } from './chat-role.model';

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
};
