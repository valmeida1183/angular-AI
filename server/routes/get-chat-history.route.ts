import { Request, Response } from 'express';
import { conversations } from '../db/db-data';
import { ConversationSummary } from '../model/conversation-summary.model';

// Returns the one-line summary of every conversation (id + title), without the
// full message thread. Chat history is conceptually per-user, but authentication
// does not exist yet, so this returns all conversations in the in-memory DB.
export function getChatHistory(request: Request, response: Response) {
  const summaries: ConversationSummary[] = conversations.map((conversation) => ({
    id: conversation.id,
    title: conversation.title,
  }));

  request.log.info({ count: summaries.length }, 'Retrieved chat history summaries');

  response.json(summaries);
}
