import { randomUUID } from 'node:crypto';
import { Request, Response } from 'express';
import { conversations } from '../db/db-data';
import { generateReply } from '../ai/ai-client';
import { Conversation } from '../model/conversation.model';
import { AiMessage } from '../model/ai-message.model';
import { SystemPrompts } from '../prompts/prompts';

const MAX_MESSAGE_LENGTH = 30000;
const MAX_TITLE_LENGTH = 60;

// Starts a new conversation. The request body carries a `promptId` (used to look
// up a server-side system prompt) and the user's initial `message`. The system
// prompt is prepended only to the transient payload sent to the AI provider; it
// is never stored on the conversation nor returned to the client, so it cannot
// be manipulated by or leaked to the frontend. Only the AI reply and the new
// conversation id are sent back.
export async function startConversation(request: Request, response: Response) {
  const { promptId, message } = request.body ?? {};

  if (typeof promptId !== 'string' || typeof message !== 'string') {
    response.status(400).json({ message: 'promptId and message are required' });
    return;
  }

  const userMessage = message.trim();

  if (userMessage.length === 0 || userMessage.length > MAX_MESSAGE_LENGTH) {
    response
      .status(400)
      .json({ message: `message must be between 1 and ${MAX_MESSAGE_LENGTH} characters` });
    return;
  }

  const systemPrompt = SystemPrompts.get(promptId);

  if (!systemPrompt) {
    request.log.info({ promptId }, 'Unknown promptId');
    response.status(400).json({ message: 'Unknown promptId' });
    return;
  }

  const aiMessages: AiMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userMessage },
  ];

  let reply: string;

  try {
    reply = await generateReply(aiMessages);
  } catch (error) {
    request.log.error({ error, promptId }, 'Failed to generate AI reply');
    response.status(502).json({ message: 'Failed to generate a reply' });
    return;
  }

  const conversation: Conversation = {
    id: randomUUID(),
    userId: request.userId!,
    promptId,
    title: userMessage.slice(0, MAX_TITLE_LENGTH),
    messages: [
      { id: randomUUID(), role: 'user', content: userMessage },
      { id: randomUUID(), role: 'assistant', content: reply },
    ],
  };

  conversations.push(conversation);

  request.log.info({ conversationId: conversation.id, promptId }, 'Started new conversation');

  response.status(201).json({ conversationId: conversation.id, reply });
}
