import { AlgorithmType } from '../types';
import { CodeLine } from './codeLanguages';

const legacyLineIds: Record<AlgorithmType, Record<number, string>> = {
  dp: {
    2: 'init-n', 4: 'init-dp', 5: 'init-result', 8: 'loop-len1', 9: 'set-len1',
    13: 'loop-len', 14: 'loop-i', 15: 'calc-j', 16: 'check-char-neq', 17: 'set-false',
    19: 'check-short', 20: 'set-short-true', 22: 'transfer', 25: 'check-update',
    26: 'update-len', 27: 'update-start', 31: 'return',
  },
  'center-expansion': {
    3: 'init-result', 5: 'loop-center', 6: 'expand-odd', 7: 'expand-even', 8: 'max-len',
    9: 'check-update', 10: 'update-start', 11: 'update-end', 17: 'expand-func',
    18: 'while-cond1', 19: 'while-cond2', 20: 'expand-left', 21: 'expand-right',
    23: 'return-len',
  },
};

export function legacyLineId(algorithm: AlgorithmType, line: number): string | undefined {
  return legacyLineIds[algorithm][line];
}

export function bindDebugValues<T>(
  selectedLines: CodeLine[],
  algorithm: AlgorithmType,
  primaryLine: number,
  secondaryLines: number[],
  valuesByLegacyLine: Map<number, T[]>,
  semanticPrimaryId?: string,
): { primaryId?: string; secondaryIds: string[]; valuesById: Map<string, T[]> } {
  const selectedIds = new Set(selectedLines.map(line => line.id));
  const primaryCandidate = semanticPrimaryId ?? legacyLineId(algorithm, primaryLine);
  const secondaryIds = secondaryLines.map(line => legacyLineId(algorithm, line)).filter((id): id is string => Boolean(id && selectedIds.has(id)));
  const valuesById = new Map<string, T[]>();
  for (const [line, values] of valuesByLegacyLine) {
    const id = legacyLineId(algorithm, line);
    if (id && selectedIds.has(id)) valuesById.set(id, values);
  }
  return {
    ...(primaryCandidate && selectedIds.has(primaryCandidate) ? { primaryId: primaryCandidate } : {}),
    secondaryIds,
    valuesById,
  };
}
