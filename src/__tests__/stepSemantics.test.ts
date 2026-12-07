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
