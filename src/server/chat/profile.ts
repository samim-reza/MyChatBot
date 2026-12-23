import { readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * The private half of the chatbot's knowledge: facts that are not on the site.
 * Everything public (jobs, projects, papers, skills) comes from `src/config`.
 *
 * `private` holds values the server may compute with but must never send to
 * the model, so no prompt can talk the bot into revealing them.
 */
interface ProfileFile {
  private?: { birth_date?: string } & Record<string, unknown>;
  [section: string]: unknown;
}

export interface Profile {
  /** Sections that are safe to put in the prompt. */
  facts: Record<string, unknown>;
  /** `YYYY-MM-DD`, or null when the profile does not set one. */
  birthDate: string | null;
}

export function parseProfile(json: string): Profile {
  const { private: secrets, ...facts } = JSON.parse(json) as ProfileFile;
  return { facts, birthDate: secrets?.birth_date ?? null };
}

let cached: Profile | null = null;

export function loadProfile(): Profile {
  if (cached) return cached;
  const file =
    process.env.CHAT_PROFILE_PATH ||
    path.join(process.cwd(), 'data', 'profile.json');
  cached = parseProfile(readFileSync(file, 'utf8'));
  return cached;
}

/** Today's date in Dhaka as `YYYY-MM-DD`. */
export function dhakaToday(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(
    now,
  );
}

export function ageOn(birthDate: string, today: string): number {
  const years = Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4));
  return today.slice(5) < birthDate.slice(5) ? years - 1 : years;
}
