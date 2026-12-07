import { describe, expect, it } from 'vitest';
import { createInputSubmission } from '../utils/inputController';

describe('input submission', () => {
  it('keeps current visualization unchanged for invalid input', () => {
    const result = createInputSubmission('bad input', 'babad');
    expect(result).toEqual({ accepted: false, value: 'babad', error: '只允许输入数字和英文字母' });
  });

  it('submits normalized valid input', () => {
    expect(createInputSubmission('abba', 'babad')).toEqual({ accepted: true, value: 'abba', error: null });
  });
});
