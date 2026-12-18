import { expect } from '@playwright/test';

// Allow minor compression artifacts in the WebM alpha channel.
export function expectRecordEdges(alphaAt: (position: number) => number) {
  for (const x of [0, 92, 511, 540, 568, 988, 1079]) expect(alphaAt(x)).toBeLessThan(10);
  for (const x of [102, 502, 577, 977]) expect(alphaAt(x)).toBeGreaterThan(245);
}
