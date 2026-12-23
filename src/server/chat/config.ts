function positiveInt(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

const EFFORTS = ['low', 'medium', 'high'] as const;
type Effort = (typeof EFFORTS)[number];

function effort(value: string | undefined): Effort {
  return EFFORTS.find((level) => level === value) ?? 'low';
}

/**
 * Chat settings. Read on demand rather than at import time because the
 * standalone server loads its `.env` file after modules are evaluated.
 */
export function chatConfig(env: NodeJS.ProcessEnv = process.env) {
  return {
    apiKey: env.ANTHROPIC_API_KEY || '',
    /** Needed when the API key is not tied to a single workspace. */
    workspaceId: env.ANTHROPIC_WORKSPACE_ID || '',
    model: env.CHAT_MODEL || 'claude-opus-5-6',
    effort: effort(env.CHAT_EFFORT),
    /** Covers the model's thinking as well as the visible answer. */
    maxTokens: 4096,
    perMinute: positiveInt(env.CHAT_LIMIT_PER_MINUTE, 10),
    perDay: positiveInt(env.CHAT_LIMIT_PER_DAY, 60),
    /** Ceiling across all visitors, so abuse cannot run up the bill. */
    totalPerDay: positiveInt(env.CHAT_LIMIT_TOTAL_PER_DAY, 300),
  };
}

export type ChatConfig = ReturnType<typeof chatConfig>;

export const LIMITS = {
  questionChars: 2000,
  answerChars: 6000,
  historyTurns: 10,
  /** Enough for ten full turns of Bengali, which is three bytes a character. */
  bodyBytes: 256 * 1024,
} as const;
