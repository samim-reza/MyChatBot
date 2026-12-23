import { ageOn, dhakaToday, parseProfile } from '@/server/chat/profile';
import { dailyPrompt, stablePrompt } from '@/server/chat/prompt';
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('age', () => {
  it('changes on the birthday, not before', () => {
    expect(ageOn('2000-06-15', '2026-06-14')).toBe(25);
    expect(ageOn('2000-06-15', '2026-06-15')).toBe(26);
    expect(ageOn('2000-06-15', '2027-01-05')).toBe(26);
  });

  it('uses the date in Dhaka', () => {
    expect(dhakaToday(new Date('2026-12-31T18:30:00Z'))).toBe('2027-01-01');
  });
});

describe('prompt', () => {
  const profile = parseProfile(
    '{"private":{"birth_date":"2000-01-31","phone":"+8801000000000"},"hobbies":["Chess"]}',
  );

  it('contains site facts and profile facts but nothing private', () => {
    const prompt = stablePrompt(profile) + dailyPrompt(profile);
    expect(prompt).toContain('SloanCode');
    expect(prompt).toContain('Chess');
    expect(prompt).not.toContain('2000-01-31');
    expect(prompt).not.toContain('8801000000000');
  });

  it('keeps the cached part identical from one day to the next', () => {
    expect(stablePrompt(profile)).toBe(stablePrompt(profile));
    expect(stablePrompt(profile)).not.toContain(dhakaToday());
    expect(dailyPrompt(profile, new Date('2026-12-23T06:00:00Z'))).toBe(
      'Today is 2026-12-23 in Dhaka. I am 26 years old.',
    );
  });
});

// Checks the real private file on machines that have it; CI does not.
const REAL_PROFILE = 'data/profile.json';
describe.skipIf(!existsSync(REAL_PROFILE))('real profile', () => {
  it('leaks no phone number or birth date into the prompt', () => {
    const profile = parseProfile(readFileSync(REAL_PROFILE, 'utf8'));
    const prompt = stablePrompt(profile) + dailyPrompt(profile);
    expect(profile.birthDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(prompt).not.toContain(profile.birthDate);
    expect(prompt).not.toMatch(/\+?880[\s-]?\d{4}/);
    const spelledOut = new Date(
      `${profile.birthDate}T00:00Z`,
    ).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
    expect(prompt).not.toContain(spelledOut);
  });
});
