import { describe, expect, it } from 'vitest';
import { parsePreference, serializePreference } from '../utils/preferences';

describe('persisted preferences', () => {
  it('round-trips playback speed and code language', () => {
    const value = { speed: 2, language: 'Python' as const };
    expect(parsePreference(serializePreference(value))).toEqual(value);
  });

  it('falls back safely for invalid or unsupported settings', () => {
    expect(parsePreference('{broken')).toEqual({ speed: 1, language: 'Java' });
    expect(parsePreference(JSON.stringify({ speed: 99, language: 'Ruby' }))).toEqual({ speed: 1, language: 'Java' });
  });
});
