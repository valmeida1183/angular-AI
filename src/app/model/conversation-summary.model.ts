import { Conversation } from './conversation.model';

// A conversation without its message thread, used for the chat history list.
export type ConversationSummary = Pick<Conversation, 'id' | 'title'>;
