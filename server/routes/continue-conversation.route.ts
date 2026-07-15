import { randomUUID } from 'node:crypto';
import { Request, Response } from 'express';
import { conversations } from '../db/db-data';
import { generateReply } from '../ai/ai-client';
import { AiMessage } from '../model/ai-message.model';
import { SystemPrompts } from '../prompts/prompts';

const MAX_MESSAGE_LENGTH = 30000;

// Continues an existing conversation. The request body carries the
// `conversationId` and the next user `message`. The stored thread is retrieved
// from the in-memory DB, the new user message is appended, and the whole thread
// (with the conversation's server-side system prompt prepended only to the
// transient AI payload) is sent to the provider for a fresh reply. The user
// message and the AI reply are then persisted on the conversation and the reply
// is returned to the client.
export async function continueConversation(request: Request, response: Response) {
  const { conversationId, message } = request.body ?? {};

  if (typeof conversationId !== 'string' || typeof message !== 'string') {
    response.status(400).json({ message: 'conversationId and message are required' });
    return;
  }

  const userMessage = message.trim();

  if (userMessage.length === 0 || userMessage.length > MAX_MESSAGE_LENGTH) {
    response
      .status(400)
      .json({ message: `message must be between 1 and ${MAX_MESSAGE_LENGTH} characters` });
    return;
  }

  // Scope the lookup to the authenticated user: a conversation owned by someone
  // else is treated as not found, so the endpoint never confirms the existence of
  // another user's conversation (OWASP object-level authorization).
  const conversation = conversations.find(
    (candidate) => candidate.id === conversationId && candidate.userId === request.userId,
  );

  if (!conversation) {
    request.log.info({ conversationId }, 'Conversation not found');
    response.status(404).json({ message: 'Conversation not found' });
    return;
  }

  const systemPrompt = SystemPrompts.get(conversation.promptId);

  if (!systemPrompt) {
    request.log.error(
      { conversationId, promptId: conversation.promptId },
      'Conversation references an unknown promptId',
    );
    response.status(500).json({ message: 'Failed to generate a reply' });
    return;
  }

  const aiMessages: AiMessage[] = [
    { role: 'system', content: systemPrompt },
    ...conversation.messages.map(({ role, content }) => ({ role, content })),
    { role: 'user', content: userMessage },
  ];

  let reply: string;

  try {
    reply = await generateReply(aiMessages);
  } catch (error) {
    request.log.error({ error, conversationId }, 'Failed to generate AI reply');
    response.status(502).json({ message: 'Failed to generate a reply' });
    return;
  }

  conversation.messages.push(
    { id: randomUUID(), role: 'user', content: userMessage },
    { id: randomUUID(), role: 'assistant', content: reply },
  );

  request.log.info(
    { conversationId, messageCount: conversation.messages.length },
    'Continued conversation',
  );

  response.json({ conversationId: conversation.id, reply });
}
