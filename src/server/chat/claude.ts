import type { ChatConfig } from '@/server/chat/config';
import type { ChatTurn } from '@/types/chat';
import Anthropic from '@anthropic-ai/sdk';

export interface AskOptions {
  config: ChatConfig;
  system: { stable: string; daily: string };
  history: ChatTurn[];
  question: string;
  signal?: AbortSignal;
}

export type AskClaude = (options: AskOptions) => AsyncGenerator<string>;

const DECLINED =
  "I can't help with that one here. Ask me about my work, projects or research, or email me at [samimreza2111@gmail.com](mailto:samimreza2111@gmail.com).";
const CUT_SHORT = '\n\n(That got long. Ask me to continue.)';

let client: Anthropic | null = null;

function getClient(config: ChatConfig): Anthropic {
  client ??= new Anthropic({
    apiKey: config.apiKey,
    timeout: 60_000,
    maxRetries: 1,
    defaultHeaders: config.workspaceId
      ? { 'anthropic-workspace-id': config.workspaceId }
      : undefined,
  });
  return client;
}

/**
 * If a safety classifier wrongly declines a harmless question, the API can
 * retry it on another model within the same request. Haiku has no such retry.
 */
function refusalFallback(model: string) {
  return /^claude-(opus|sonnet|fable)-5/.test(model)
    ? {
        betas: ['server-side-fallback-2026-07-01' as const],
        fallbacks: 'default' as const,
      }
    : {};
}

/** Streams Claude's answer as plain text pieces. */
export const askClaude: AskClaude = async function* ({
  config,
  system,
  history,
  question,
  signal,
}) {
  const stream = getClient(config).beta.messages.stream(
    {
      model: config.model,
      max_tokens: config.maxTokens,
      output_config: { effort: config.effort },
      ...refusalFallback(config.model),
      system: [
        {
          type: 'text',
          text: system.stable,
          cache_control: { type: 'ephemeral' },
        },
        { type: 'text', text: system.daily },
      ],
      messages: [
        ...history.flatMap((turn) => [
          { role: 'user' as const, content: turn.question },
          { role: 'assistant' as const, content: turn.answer },
        ]),
        { role: 'user' as const, content: question },
      ],
    },
    { signal },
  );

  let answered = false;
  for await (const event of stream) {
    if (
      event.type === 'content_block_delta' &&
      event.delta.type === 'text_delta' &&
      event.delta.text
    ) {
      answered = true;
      yield event.delta.text;
    }
  }

  const { stop_reason: stopReason } = await stream.finalMessage();
  if (stopReason === 'refusal') yield answered ? `\n\n${DECLINED}` : DECLINED;
  else if (stopReason === 'max_tokens') yield CUT_SHORT;
  else if (!answered) throw new Error(`Empty answer (${stopReason})`);
};
