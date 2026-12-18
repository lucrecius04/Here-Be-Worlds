import { describe, expect, it } from 'vitest';
import { safeDecode, safeHash } from './safe-hash';

describe('safe-hash', () => {
  it('dekóduje platnou kotvu', () => {
    expect(safeHash('#prvn%C3%AD-plamen')).toBe('první-plamen');
    expect(safeHash('')).toBe('');
  });
  it('chybné kódování neshodí stránku', () => {
    expect(safeHash('#%')).toBe('');
    expect(safeHash('#%E0%A4%A')).toBe('');
    expect(safeDecode('https://x/%', 'https://x/%')).toBe('https://x/%');
  });
});
