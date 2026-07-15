import { Request, Response } from 'express';
import { conversations } from '../db/db-data';
import { Conversation } from '../model/conversation.model';

// Returns a single conversation with its full message thread, looked up by the
// `id` path variable and scoped to the authenticated caller. A conversation owned
// by another user is treated as not found, so the endpoint never confirms the
// existence of someone else's conversation (OWASP object-level authorization).
// Messages with the 'system' role, and the internal `userId`, are filtered out
// before the conversation is returned to the client.
export function getChatConversation(request: Request, response: Response) {
  const conversationId = request.params.id;

  const conversation = conversations.find(
    (candidate) => candidate.id === conversationId && candidate.userId === request.userId,
  );

  if (!conversation) {
    request.log.info({ conversationId }, 'Conversation not found');
    response.status(404).json({ message: 'Conversation not found' });
    return;
  }

  // Drop the internal `userId` and any 'system' messages before returning the
  // conversation to the client.
  const { userId, ...publicConversation } = conversation;

  const result: Omit<Conversation, 'userId'> = {
    ...publicConversation,
    messages: conversation.messages.filter((message) => message.role !== 'system'),
  };

  request.log.info(
    { conversationId, messageCount: result.messages.length },
    'Retrieved conversation',
  );

  response.json(result);
}
