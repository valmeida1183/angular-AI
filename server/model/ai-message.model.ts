import { ChatRole } from './chat-role.model';

// A single message in the payload sent to the AI provider. Deliberately minimal
// (role + content only) and provider-agnostic, so the transport layer does not
// depend on how conversations are stored internally.
export type AiMessage = {
  role: ChatRole;
  content: string;
};
