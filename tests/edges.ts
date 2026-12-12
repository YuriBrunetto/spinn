import { expect } from '@playwright/test';

// Sample the charcoal and the black rim on both sides of a 1080-pixel diameter line.
export function expectRecordEdges(redAt: (position: number) => number) {
  for (const position of [60, 1019]) expect(redAt(position)).toBeGreaterThan(40);
  for (const position of [80, 999]) expect(redAt(position)).toBeLessThan(40);
}
