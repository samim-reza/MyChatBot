import type { ChatConfig } from '@/server/chat/config';

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

type Limits = Pick<ChatConfig, 'perMinute' | 'perDay' | 'totalPerDay'>;
type LimitResult = 'ok' | 'slow-down' | 'daily' | 'site-daily';

/**
 * In-memory limits for a single Node process. They reset on restart, so they
 * are a brake on abuse; the hard ceiling is the spend limit in the Claude
 * Console.
 */
export class RateLimiter {
  private visits = new Map<string, number[]>();
  private dayStart = 0;
  private total = 0;

  /** Records one question. `visitor` is null when the IP is not known. */
  check(visitor: string | null, limits: Limits, now = Date.now()): LimitResult {
    if (now - this.dayStart >= DAY) {
      this.dayStart = now;
      this.total = 0;
      this.dropExpired(now);
    }
    if (this.total >= limits.totalPerDay) return 'site-daily';

    if (visitor) {
      const recent = (this.visits.get(visitor) ?? []).filter(
        (time) => now - time < DAY,
      );
      if (recent.length >= limits.perDay) return 'daily';
      const lastMinute = recent.filter((time) => now - time < MINUTE).length;
      if (lastMinute >= limits.perMinute) return 'slow-down';
      recent.push(now);
      this.visits.set(visitor, recent);
    }

    this.total += 1;
    return 'ok';
  }

  private dropExpired(now: number) {
    for (const [visitor, times] of this.visits) {
      if (times.every((time) => now - time >= DAY)) this.visits.delete(visitor);
    }
  }
}

const PRIVATE_IP =
  /^(::1$|::ffff:127\.|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|f[cd])/i;

/**
 * The visitor's address as reported by the web server in front of Node. The
 * last public entry is the one our own proxy added; earlier entries are
 * whatever the client chose to send.
 */
export function visitorIp(headers: Headers): string | null {
  const chain = (headers.get('x-forwarded-for') ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => entry && !PRIVATE_IP.test(entry));
  return chain.at(-1) ?? (headers.get('x-real-ip')?.trim() || null);
}
