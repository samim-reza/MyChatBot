import type { AskClaude, AskOptions } from '@/server/chat/claude';
import { chatConfig } from '@/server/chat/config';
import { createChatHandler } from '@/server/chat/handler';
import { parseProfile } from '@/server/chat/profile';
import { describe, expect, it, vi } from 'vitest';

const profile = parseProfile(
  JSON.stringify({
    private: { birth_date: '2000-01-31', phone: '+8801000000000' },
    identity: { full_name: 'Test Person' },
  }),
);

function setup(ask: AskClaude, env: Record<string, string> = {}) {
  const logError = vi.fn();
  const settings = chatConfig({
    NODE_ENV: 'test',
    ANTHROPIC_API_KEY: 'test-key',
    ...env,
  });
  const handle = createChatHandler({
    ask,
    profile: () => profile,
    config: () => settings,
    logError,
  });
  return { handle, logError };
}

const says = (...pieces: string[]): AskClaude =>
  async function* () {
    yield* pieces;
  };

const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request('http://localhost/api/chat/stream', {
    method: 'POST',
    headers,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

describe('chat endpoint', () => {
  it('streams the answer as server-sent events', async () => {
    const { handle } = setup(says('Hel', 'lo'));
    const response = await handle(post({ question: 'Hi' }));
    expect(response.headers.get('content-type')).toContain('text/event-stream');
    expect(await response.text()).toBe(
      'data: {"type":"chunk","content":"Hel"}\n\n' +
        'data: {"type":"chunk","content":"lo"}\n\n',
    );
  });

  it('rejects bad input before calling Claude', async () => {
    const ask = vi.fn(says('unused'));
    const { handle } = setup(ask);
    const statuses = await Promise.all(
      [
        'not json',
        {},
        { question: '   ' },
        { question: 'x'.repeat(2001) },
        { question: 'Hi', history: ['x'.repeat(300_000)] },
      ].map(async (body) => (await handle(post(body))).status),
    );
    expect(statuses).toEqual([400, 400, 400, 400, 413]);
    expect(ask).not.toHaveBeenCalled();
  });

  it('keeps the last ten complete turns and drops malformed ones', async () => {
    let seen: AskOptions | undefined;
    const { handle } = setup(async function* (options) {
      seen = options;
      yield 'ok';
    });
    const history = [
      ...Array.from({ length: 12 }, (_, i) => ({
        question: `q${i}`,
        answer: 'a'.repeat(9000),
      })),
      { question: 'no answer' },
      null,
    ];
    await (await handle(post({ question: 'Hi', history }))).text();
    expect(seen?.history.map((turn) => turn.question)).toEqual([
      'q4',
      'q5',
      'q6',
      'q7',
      'q8',
      'q9',
      'q10',
      'q11',
    ]);
    expect(seen?.history[0].answer).toHaveLength(6000);
  });

  it('hides internal errors from the visitor and logs them', async () => {
    const { handle, logError } = setup(async function* () {
      yield 'partial ';
      throw new Error('secret upstream detail');
    });
    const text = await (await handle(post({ question: 'Hi' }))).text();
    expect(text).toContain('"type":"error"');
    expect(text).not.toContain('secret upstream detail');
    expect(logError).toHaveBeenCalledOnce();
  });

  it('stops the Claude request when the visitor disconnects', async () => {
    let signal: AbortSignal | undefined;
    const { handle, logError } = setup(async function* (options) {
      signal = options.signal;
      yield 'first';
      await new Promise((resolve) =>
        options.signal?.addEventListener('abort', resolve),
      );
      throw new Error('aborted');
    });
    const reader = (await handle(post({ question: 'Hi' }))).body!.getReader();
    await reader.read();
    await reader.cancel();
    expect(signal?.aborted).toBe(true);
    expect(logError).not.toHaveBeenCalled();
  });

  it('limits each visitor separately', async () => {
    const { handle } = setup(says('ok'), { CHAT_LIMIT_PER_MINUTE: '2' });
    const ask = async (ip: string) =>
      (await handle(post({ question: 'Hi' }, { 'x-forwarded-for': ip })))
        .status;
    expect([
      await ask('203.0.113.1'),
      await ask('203.0.113.1'),
      await ask('203.0.113.1'),
      await ask('203.0.113.2'),
    ]).toEqual([200, 200, 429, 200]);
  });

  it('reports a missing key as unavailable', async () => {
    const { handle } = setup(says('unused'), { ANTHROPIC_API_KEY: '' });
    const health = await handle(new Request('http://localhost/'));
    expect(health.status).toBe(503);
    expect(await health.json()).toMatchObject({ api_key: false });
    expect((await handle(post({ question: 'Hi' }))).status).toBe(503);
  });
});
