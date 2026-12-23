import { RateLimiter, visitorIp } from '@/server/chat/rate-limit';
import { describe, expect, it } from 'vitest';

const HOUR = 60 * 60 * 1000;
const START = Date.UTC(2026, 0, 1);

describe('RateLimiter', () => {
  it('recovers after a minute and enforces the daily limit', () => {
    const limiter = new RateLimiter();
    const limits = { perMinute: 2, perDay: 3, totalPerDay: 100 };
    const at = (ms: number) => limiter.check('a', limits, START + ms);
    expect([at(0), at(1), at(2)]).toEqual(['ok', 'ok', 'slow-down']);
    expect(at(61_000)).toBe('ok');
    expect(at(HOUR)).toBe('daily');
    expect(at(25 * HOUR)).toBe('ok');
  });

  it('caps the whole site even when visitors are unknown', () => {
    const limiter = new RateLimiter();
    const limits = { perMinute: 9, perDay: 9, totalPerDay: 2 };
    const at = (ms: number) => limiter.check(null, limits, START + ms);
    expect([at(0), at(1), at(2)]).toEqual(['ok', 'ok', 'site-daily']);
    expect(at(25 * HOUR)).toBe('ok');
  });
});

describe('visitorIp', () => {
  const ip = (headers: Record<string, string>) =>
    visitorIp(new Headers(headers));

  it('trusts the entry our own proxy added, not what the client sent', () => {
    expect(ip({ 'x-forwarded-for': '1.1.1.1, 203.0.113.9' })).toBe(
      '203.0.113.9',
    );
    expect(ip({ 'x-forwarded-for': '203.0.113.9, 127.0.0.1' })).toBe(
      '203.0.113.9',
    );
    expect(ip({ 'x-real-ip': '203.0.113.9' })).toBe('203.0.113.9');
    expect(ip({})).toBeNull();
  });
});
