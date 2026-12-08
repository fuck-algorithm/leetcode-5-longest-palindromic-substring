import { describe, expect, it } from 'vitest';
import { bindDebugValues } from '../utils/codeBinding';
import { getCodeLines } from '../utils/codeLanguages';

describe('semantic code binding', () => {
  it('binds variables and highlights by stable IDs across line-number changes', () => {
    const selected = getCodeLines('dp', 'Python');
    const result = bindDebugValues(selected, 'dp', 22, [13, 15], new Map([[22, [{ name: 'dp', value: 'true' }]]]), 'transfer');
    expect(result.primaryId).toBe('transfer');
    expect(result.secondaryIds).toEqual(['loop-len', 'calc-j']);
    expect(result.valuesById.get('transfer')).toEqual([{ name: 'dp', value: 'true' }]);
  });

  it('does not place variable badges on an unrelated line when an anchor is absent', () => {
    const canonical = getCodeLines('dp', 'Java');
    const shortened = canonical.filter(line => line.id !== 'transfer');
    const result = bindDebugValues(shortened, 'dp', 22, [], new Map([[22, [{ name: 'dp', value: 'false' }]]]), 'transfer');
    expect(result.primaryId).toBeUndefined();
    expect(result.valuesById.size).toBe(0);
  });
});
