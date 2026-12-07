import { CodeLanguage } from './codeLanguages';

export interface Preferences { speed: number; language: CodeLanguage; }
const DEFAULTS: Preferences = { speed: 1, language: 'Java' };

export function serializePreference(preferences: Preferences): string {
  return JSON.stringify(preferences);
}

export function parsePreference(value: string | null): Preferences {
  if (!value) return DEFAULTS;
  try {
    const parsed = JSON.parse(value) as Partial<Preferences>;
    const language = ['Java', 'Python', 'Go', 'JavaScript'].includes(parsed.language ?? '') ? parsed.language as CodeLanguage : DEFAULTS.language;
    const speed = [0.5, 1, 1.5, 2, 2.5, 3].includes(parsed.speed ?? -1) ? parsed.speed! : DEFAULTS.speed;
    return { speed, language };
  } catch { return DEFAULTS; }
}
