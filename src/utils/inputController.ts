import { validateInput } from './validation';

export interface InputSubmission {
  accepted: boolean;
  value: string;
  error: string | null;
}

export function createInputSubmission(input: string, currentValue: string): InputSubmission {
  const validation = validateInput(input);
  if (!validation.isValid) return { accepted: false, value: currentValue, error: validation.error ?? '输入无效' };
  return { accepted: true, value: validation.sanitizedInput ?? input, error: validation.error ?? null };
}
