import { describe, expect, it } from 'vitest';
import { formatFcfa } from '../src/lib/format';
describe('formatFcfa',()=>{it('formats XOF without decimals',()=>{expect(formatFcfa(5000)).toBe('5 000 FCFA');});it('rejects negative amounts',()=>{expect(()=>formatFcfa(-1)).toThrow(RangeError);});});