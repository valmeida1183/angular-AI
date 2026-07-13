import { UserMessageSeverity } from './user-message-severity.model';

// A single message shown to the user in the top messages bar.
export type UserMessage = {
  id: string;
  severity: UserMessageSeverity;
  text: string;
};
