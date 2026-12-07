import { describe, expect, it } from 'vitest';
import { isValidChar, truncateInput, validateInput } from '../utils/validation';

describe('validateInput', () => {
  it('accepts non-empty alphanumeric input', () => {
    expect(validateInput('a1B')).toEqual({ isValid: true, sanitizedInput: 'a1B' });
  });

  it('rejects empty and unsupported characters', () => {
    expect(validateInput('').isValid).toBe(false);
    expect(validateInput('a b').isValid).toBe(false);
    expect(validateInput('回文').isValid).toBe(false);
  });

  it('truncates input longer than the documented maximum', () => {
    const result = validateInput('a'.repeat(60));
    expect(result.isValid).toBe(true);
    expect(result.sanitizedInput).toHaveLength(50);
  });

  it('validates individual allowed characters and truncation helper', () => {
    expect(isValidChar('A')).toBe(true);
    expect(isValidChar('-')).toBe(false);
    expect(truncateInput('abcdef', 3)).toBe('abc');
    expect(truncateInput('abc', 3)).toBe('abc');
  });
});
