import 'dotenv/config';
import express from 'express';
import { pinoHttp } from 'pino-http';
import { getRoot } from './routes/root.route';
import { getChatHistory } from './routes/get-chat-history.route';
import { getChatConversation } from './routes/get-chat-conversation.route';
import { startConversation } from './routes/start-conversation.route';
import { continueConversation } from './routes/continue-conversation.route';
import { signIn } from './routes/sign-in.route';
import { signUp } from './routes/sign-up.route';

const DEFAULT_PORT = 9000;
const MAX_REQUEST_BODY_SIZE = '32kb';

const app = express();
const logger = pinoHttp();

app.use(logger);
app.use(express.json({ limit: MAX_REQUEST_BODY_SIZE }));

app.get('/', getRoot);
app.get('/api/get-chat-history', getChatHistory);
app.get('/api/get-chat-conversation/:id', getChatConversation);
app.post('/api/start-conversation', startConversation);
app.post('/api/continue-conversation', continueConversation);
app.post('/api/sign-in', signIn);
app.post('/api/sign-up', signUp);

const port = Number(process.env.PORT) || DEFAULT_PORT;

app.listen(port, () => {
  logger.logger.info(`Server running on http://localhost:${port}`);
});
