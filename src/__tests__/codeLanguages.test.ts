import { describe, expect, it } from 'vitest';
import { getCodeLines, CodeLanguage } from '../utils/codeLanguages';
import { CenterExpansionExecutor } from '../algorithms/centerExpansion';

describe('code language mappings', () => {
  it('provides non-empty snippets with shared semantic anchors', () => {
    const languages: CodeLanguage[] = ['Java', 'Python', 'Go', 'JavaScript'];
    for (const language of languages) {
      const lines = getCodeLines('center-expansion', language);
      expect(lines.length).toBeGreaterThan(5);
      expect(lines.some(line => line.id === 'while-cond2')).toBe(true);
      expect(lines.every(line => line.text.length > 0)).toBe(true);
    }
  });

  it('uses language-specific syntax and keeps the Java default', () => {
    expect(getCodeLines('dp', 'Java')).toContainEqual(expect.objectContaining({ text: expect.stringContaining('boolean[][] dp') }));
    expect(getCodeLines('dp', 'Python').some(line => line.text.includes('def longestPalindrome'))).toBe(true);
    expect(getCodeLines('dp', 'Go').some(line => line.text.includes('func longestPalindrome'))).toBe(true);
    expect(getCodeLines('dp', 'JavaScript').some(line => line.text.includes('function longestPalindrome'))).toBe(true);
  });

  it('allocates each row of the Go DP table before writing cells', () => {
    const lines = getCodeLines('dp', 'Go');
    expect(lines.some(line => line.text.includes('dp[i] = make([]bool, n)'))).toBe(true);
  });

  it('maps a double-character center to the even expansion anchor', () => {
    const step = new CenterExpansionExecutor().execute('cbbd').find(item => item.centerType === 'double' && item.detailedState === 'init-pointers');
    expect(step?.anchorIds).toContain('expand-even');
  });
});
