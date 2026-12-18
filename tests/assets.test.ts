import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { RAKO } from '../src/mascot/palette';

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const files = walk('src').filter((f) => /\.(tsx?|css)$/.test(f));
const read = (f: string) => readFileSync(f, 'utf8');

describe('lineless asset rule', () => {
  it('no SVG stroke attribute or CSS stroke anywhere in src', () => {
    const offenders = files.filter((f) => {
      const s = read(f);
      return (
        /\bstroke(?:Width|Linecap|Linejoin|Dasharray)?\s*=\s*[{"]/.test(s) ||
        /stroke(?:-width)?\s*:/.test(s.replace(/stroke:\s*none/g, ''))
      );
    });
    expect(offenders).toEqual([]);
  });
  it('no SVG filter shadows or outlines on art', () => {
    const offenders = files.filter(
      (f) => /<feDropShadow|outline:\s*\d/.test(read(f)) && !f.endsWith('index.css'),
    );
    expect(offenders).toEqual([]);
  });
  it("Rako's signature colours stay inside src/mascot, src/avatar and src/art", () => {
    const unique = [RAKO.mask, RAKO.eye, RAKO.nose].map((c) => c.toLowerCase());
    const offenders = files.filter(
      (f) =>
        !/[\\/](mascot|avatar|art)[\\/]/.test(f) && unique.some((c) => read(f).toLowerCase().includes(c)),
    );
    expect(offenders).toEqual([]);
  });
});
