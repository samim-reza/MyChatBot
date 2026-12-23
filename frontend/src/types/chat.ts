/** One finished question/answer pair, sent back to the server as context. */
export interface ChatTurn {
  question: string;
  answer: string;
}

/** Server-sent events emitted by `POST /api/chat/stream`. */
export type ChatEvent =
  { type: 'chunk'; content: string } | { type: 'error'; content: string };
