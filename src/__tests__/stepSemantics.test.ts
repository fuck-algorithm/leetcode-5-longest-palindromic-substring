import { describe, expect, it } from 'vitest';
import { CenterExpansionExecutor } from '../algorithms/centerExpansion';
import { DPAlgorithmExecutor } from '../algorithms/dp';

const operationTypes = new Set(['init', 'read', 'compare', 'move', 'match', 'update', 'done']);
const dpAnchors = new Set([
  'init-dp', 'init-result', 'loop-len1', 'set-len1', 'loop-len', 'loop-i', 'calc-j',
  'check-char-neq', 'set-false', 'else', 'check-short', 'set-short-true', 'transfer',
  'check-update', 'update-len', 'update-start', 'return',
]);
const centerAnchors = new Set([
  'init-result', 'loop-center', 'expand-odd', 'expand-even', 'max-len', 'check-update',
  'update-start', 'update-end', 'while-cond1', 'while-cond2', 'expand-left', 'expand-right',
  'return', 'return-len',
]);

function expectSemanticSteps(steps: Array<{
  operation?: string;
  narration?: string;
  anchorIds?: string[];
  stepNumber: number;
  totalSteps: number;
}>, allowedAnchors: Set<string>) {
  expect(steps.length).toBeGreaterThan(0);
  steps.forEach((step, index) => {
    expect(operationTypes.has(step.operation ?? '')).toBe(true);
    expect(step.narration?.trim().length).toBeGreaterThan(10);
    expect(step.narration).not.toMatch(/^(处理中|继续|准备开始)[。！!]?$/);
    expect(step.anchorIds?.length).toBeGreaterThan(0);
    step.anchorIds?.forEach(anchor => expect(allowedAnchors.has(anchor)).toBe(true));
    expect(step.stepNumber).toBe(index + 1);
    expect(step.totalSteps).toBe(steps.length);
  });
}

describe('algorithm step semantics', () => {
  it('explains why center expansion matches, stops, and updates the answer', () => {
    const steps = new CenterExpansionExecutor().execute('abac');
    const mismatch = steps.find(step => step.detailedState === 'mismatched');
    const boundary = steps.find(step => step.detailedState === 'boundary');
    const update = steps.find(step => step.detailedState === 'update-longest');
    const evenCenter = steps.find(step => step.detailedState === 'select-center' && step.centerType === 'double');

    expect(evenCenter?.narration).toMatch(/相邻字符之间|两个字符之间/);
    expect(mismatch?.narration).toMatch(/不相同|不同/);
    expect(mismatch?.narration).toMatch(/停止|不能/);
    expect(boundary?.narration).toMatch(/边界/);
    expect(update?.narration).toMatch(/最长|答案/);
    expect(steps.every((step, index) => index === 0 || step.narration !== steps[index - 1]?.narration)).toBe(true);
  });

  it('keeps narration concise and distinct on repetitive and boundary inputs', () => {
    for (const input of ['aaaa', 'abba', 'abc', 'x']) {
      const steps = [
        ...new CenterExpansionExecutor().execute(input),
        ...new DPAlgorithmExecutor().execute(input),
      ];
      expect(steps.every(step => step.narration.length <= 120)).toBe(true);
      for (let index = 1; index < steps.length; index++) {
        const previous = steps[index - 1]!;
        const current = steps[index]!;
        if (previous.type === current.type) {
          expect(current.narration).not.toBe(previous.narration);
        }
      }
    }
  });

  it('explains the short-substring base case in the DP recurrence', () => {
    const steps = new DPAlgorithmExecutor().execute('abba');
    const recurrence = steps.find(step => step.description.startsWith('状态转移方程'));

    expect(recurrence?.narration).toMatch(/长度为 2 和 3|长度不超过 3/);
    expect(recurrence?.narration).toMatch(/只需两端相同|无需再查内部格/);
    expect(recurrence?.narration).toMatch(/更长|内部格/);
  });

  it('explains DP dependencies and why a cell is true or false', () => {
    const steps = new DPAlgorithmExecutor().execute('abac');
    const mismatch = steps.find(step => step.description.includes('首尾不同'));
    const dependency = steps.find(step => step.description.includes('内部 dp[') && step.description.includes('是否为回文'));
    const innerResult = steps.find(step => step.description.startsWith('dp[') && step.description.includes('内部'));
    const result = steps.find(step => step.description.includes('首尾相同 + 内部是回文'));

    expect(mismatch?.narration).toMatch(/首尾|两端/);
    expect(mismatch?.narration).toMatch(/不相同|不一致/);
    expect(dependency?.narration).toMatch(/内部|子串/);
    expect(dependency?.narration).toMatch(/决定|判断/);
    expect(innerResult?.narration).toContain('当前格 dp[1][1]');
    expect(innerResult?.narration).toContain('外层');
    expect(result?.narration).toMatch(/dp\[/);
    expect(steps.every((step, index) => index === 0 || step.narration !== steps[index - 1]?.narration)).toBe(true);
  });

  it('describes DP snapshots with a meaningful action and code anchor', () => {
    const steps = new DPAlgorithmExecutor().execute('babad');
    expectSemanticSteps(steps, dpAnchors);
    expect(steps[steps.length - 1]?.currentLongestPalindrome.text).toBe('bab');
  });

  it('describes center expansion with a meaningful action and code anchor', () => {
    const steps = new CenterExpansionExecutor().execute('cbbd');
    expectSemanticSteps(steps, centerAnchors);
    expect(steps[steps.length - 1]?.currentLongestPalindrome.text).toBe('bb');
  });

  it('keeps DP table values as immutable per-step snapshots', () => {
    const steps = new DPAlgorithmExecutor().execute('abba');
    const before = steps[0]?.dpTable;
    const final = steps[steps.length - 1]?.dpTable;
    expect(before?.[0]?.[0]).toBeNull();
    expect(final?.[0]?.[3]).toBe(true);
    expect(before?.[0]?.[3]).toBeNull();
  });

  it('returns one readable final step for a single-character input', () => {
    const steps = new CenterExpansionExecutor().execute('x');
    expectSemanticSteps(steps, centerAnchors);
    expect(steps[steps.length - 1]?.currentLongestPalindrome.text).toBe('x');
  });
});
