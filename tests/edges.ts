import { expect } from '@playwright/test';

// Allow minor compression artifacts in the WebM alpha channel.
export function expectRecordEdges(alphaAt: (position: number) => number) {
  for (const x of [0, 60, 540, 1019, 1079]) expect(alphaAt(x)).toBeLessThan(10);
  for (const x of [80, 385, 695, 999]) expect(alphaAt(x)).toBeGreaterThan(245);
}
