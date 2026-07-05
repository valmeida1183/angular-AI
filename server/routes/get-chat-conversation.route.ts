import { Request, Response } from 'express';
import { conversations } from '../db/db-data';
import { Conversation } from '../model/conversation.model';

// Returns a single conversation with its full message thread, looked up by the
// `id` path variable. Messages with the 'system' role are internal and are
// filtered out before the conversation is returned to the client.
export function getChatConversation(request: Request, response: Response) {
  const conversationId = request.params.id;

  const conversation = conversations.find(
    (candidate) => candidate.id === conversationId,
  );

  if (!conversation) {
    request.log.info({ conversationId }, 'Conversation not found');
    response.status(404).json({ message: 'Conversation not found' });
    return;
  }

  const result: Conversation = {
    ...conversation,
    messages: conversation.messages.filter((message) => message.role !== 'system'),
  };

  request.log.info(
    { conversationId, messageCount: result.messages.length },
    'Retrieved conversation',
  );

  response.json(result);
}
