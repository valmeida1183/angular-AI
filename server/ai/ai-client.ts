import { AiMessage } from '../model/ai-message.model';

// Provider-agnostic client for the AI chat API. The concrete provider is an
// implementation detail kept behind this module: callers only pass a list of
// messages and receive the generated reply text back. Built on plain HTTP with
// the global fetch client and async/await, with no third-party SDK wrapper.

const AI_API_URL = 'https://api.openai.com/v1/chat/completions';
const DEFAULT_MODEL = 'gpt-4o-mini';
const REQUEST_TIMEOUT_MS = 30_000;

// Minimal shape of the provider response we rely on.
type ChatCompletionResponse = {
  choices?: {
    message?: {
      content?: string;
    };
  }[];
};

// Sends the given messages to the AI provider and returns the assistant reply.
// Throws if the API key is not configured or the provider request fails, so the
// caller can translate that into an appropriate HTTP error.
export async function generateReply(messages: AiMessage[]) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error('AI API key is not configured');
  }

  const model = process.env.AI_MODEL || DEFAULT_MODEL;

  const httpResponse = await fetch(AI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model, messages }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!httpResponse.ok) {
    const errorBody = await httpResponse.text();
    throw new Error(
      `AI provider request failed with status ${httpResponse.status}: ${errorBody}`,
    );
  }

  const completion = (await httpResponse.json()) as ChatCompletionResponse;
  const reply = completion.choices?.[0]?.message?.content;

  if (!reply) {
    throw new Error('AI provider returned an empty reply');
  }

  return reply;
}
