import type { ChatEvent, ChatTurn } from '@/types/chat';

/** An error whose message was written for the visitor and can be shown. */
export class ChatError extends Error {}

interface StreamChatOptions {
  question: string;
  history: ChatTurn[];
  signal: AbortSignal;
  /** Called with the whole answer so far each time more text arrives. */
  onText: (text: string) => void;
}

/** Asks the chatbot a question and resolves with the finished answer. */
export async function streamChatResponse({
  question,
  history,
  signal,
  onText,
}: StreamChatOptions): Promise<string> {
  const response = await fetch('/api/chat/stream/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, history }),
    signal,
  });

  if (!response.ok || !response.body) {
    const body = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;
    if (body?.error) throw new ChatError(body.error);
    throw new Error(`Chat request failed (${response.status})`);
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let answer = '';
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += value;
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue;
      const event = JSON.parse(line.slice(6)) as ChatEvent;
      if (event.type === 'error') throw new ChatError(event.content);
      answer += event.content;
      onText(answer);
    }
  }

  if (!answer) throw new Error('Empty response');
  return answer;
}
