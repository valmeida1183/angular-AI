// The response returned by both the start- and continue-conversation endpoints:
// the id of the (new or existing) conversation and the AI's reply text.
export type ChatReply = {
  conversationId: string;
  reply: string;
};
