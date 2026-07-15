import { Request, Response } from 'express';
import { conversations } from '../db/db-data';
import { ConversationSummary } from '../model/conversation-summary.model';

// Returns the one-line summary (id + title) of every conversation owned by the
// authenticated caller, without the full message thread. Conversations belonging
// to other users are never included.
export function getChatHistory(request: Request, response: Response) {
  const summaries: ConversationSummary[] = conversations
    .filter((conversation) => conversation.userId === request.userId)
    .map((conversation) => ({
      id: conversation.id,
      title: conversation.title,
    }));

  request.log.info({ count: summaries.length }, 'Retrieved chat history summaries');

  response.json(summaries);
}
