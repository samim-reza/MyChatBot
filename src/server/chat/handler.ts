import { type AskClaude, askClaude } from '@/server/chat/claude';
import { LIMITS, chatConfig } from '@/server/chat/config';
import { type Profile, loadProfile } from '@/server/chat/profile';
import { dailyPrompt, stablePrompt } from '@/server/chat/prompt';
import { RateLimiter, visitorIp } from '@/server/chat/rate-limit';
import type { ChatEvent, ChatTurn } from '@/types/chat';
import * as z from 'zod';

const EMAIL = 'samimreza2111@gmail.com';
const UNAVAILABLE = `I can't answer right now. Please try again in a moment, or email me at ${EMAIL}.`;

const LIMIT_MESSAGES = {
  'slow-down': 'That was a lot of questions at once. Try again in a minute.',
  daily: `You have reached today's question limit. Email me at ${EMAIL} and I will answer myself.`,
  'site-daily': `This chat has reached its limit for today. Email me at ${EMAIL} and I will answer myself.`,
} as const;

const clipped = (max: number) =>
  z.string().transform((text) => text.trim().slice(0, max));

const turnSchema = z.object({
  question: clipped(LIMITS.questionChars),
  answer: clipped(LIMITS.answerChars),
});

const bodySchema = z.object({
  question: z
    .string()
    .trim()
    .min(1, 'Please type a question.')
    .max(
      LIMITS.questionChars,
      `Please keep questions under ${LIMITS.questionChars} characters.`,
    ),
  history: z.array(z.unknown()).default([]),
});

/** Keeps the latest complete turns and drops anything malformed. */
function cleanHistory(raw: unknown[]): ChatTurn[] {
  return raw
    .slice(-LIMITS.historyTurns)
    .map((turn) => turnSchema.safeParse(turn).data)
    .filter((turn): turn is ChatTurn => Boolean(turn?.question && turn.answer));
}

const sse = (event: ChatEvent) => `data: ${JSON.stringify(event)}\n\n`;

const json = (status: number, body: unknown) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

interface Dependencies {
  ask?: AskClaude;
  profile?: () => Profile;
  config?: typeof chatConfig;
  logError?: (error: unknown) => void;
}

/**
 * Builds the chat endpoint. It speaks web-standard Request/Response, so the
 * Next.js route and the standalone cPanel server run exactly the same code.
 */
export function createChatHandler({
  ask = askClaude,
  profile = loadProfile,
  config = chatConfig,
  logError = (error) => console.error('[chat]', error),
}: Dependencies = {}) {
  const limiter = new RateLimiter();

  function health(): Response {
    let hasProfile = false;
    try {
      hasProfile = Object.keys(profile().facts).length > 0;
    } catch (error) {
      logError(error);
    }
    const configured = Boolean(config().apiKey);
    const ok = configured && hasProfile;
    return json(ok ? 200 : 503, {
      status: ok ? 'ok' : 'misconfigured',
      api_key: configured,
      profile: hasProfile,
    });
  }

  async function answer(request: Request): Promise<Response> {
    const declared = Number(request.headers.get('content-length') ?? 0);
    const text = declared > LIMITS.bodyBytes ? null : await request.text();
    if (text === null || Buffer.byteLength(text) > LIMITS.bodyBytes) {
      return json(413, { error: 'That message is too long.' });
    }

    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      return json(400, { error: 'Invalid JSON.' });
    }
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      return json(400, { error: parsed.error.issues[0].message });
    }

    const settings = config();
    if (!settings.apiKey) {
      logError(new Error('ANTHROPIC_API_KEY is not set'));
      return json(503, { error: UNAVAILABLE });
    }

    const limit = limiter.check(visitorIp(request.headers), settings);
    if (limit !== 'ok') return json(429, { error: LIMIT_MESSAGES[limit] });

    // Stops the Claude request, and its cost, when the visitor leaves.
    const abort = new AbortController();
    request.signal.addEventListener('abort', () => abort.abort());

    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const send = (event: ChatEvent) =>
          controller.enqueue(encoder.encode(sse(event)));
        try {
          const known = profile();
          const pieces = ask({
            config: settings,
            system: {
              stable: stablePrompt(known),
              daily: dailyPrompt(known),
            },
            history: cleanHistory(parsed.data.history),
            question: parsed.data.question,
            signal: abort.signal,
          });
          for await (const content of pieces) send({ type: 'chunk', content });
        } catch (error) {
          if (abort.signal.aborted) return;
          // The visitor gets a plain message; the detail stays in the log.
          logError(error);
          send({ type: 'error', content: UNAVAILABLE });
        } finally {
          if (!abort.signal.aborted) controller.close();
        }
      },
      cancel() {
        abort.abort();
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-store',
        'X-Accel-Buffering': 'no',
      },
    });
  }

  return async function handle(request: Request): Promise<Response> {
    if (request.method === 'GET') return health();
    if (request.method === 'POST') return answer(request);
    return json(405, { error: 'Method not allowed.' });
  };
}
