import { expectRecordEdges } from './edges';
import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';

test('save a square cover before video and after an encoder failure', async ({ page }) => {
  await page.addInitScript(() => Reflect.deleteProperty(window, 'VideoEncoder'));
  await page.goto('/');
  const exportButton = page.getByRole('button', { name: 'Export', exact: true });
  const save = page.getByRole('button', { name: /Save PNG/ });
  for (const attempt of [1, 2]) {
    if (attempt === 2) {
      await exportButton.click();
      await page.getByRole('button', { name: /Save WebM/ }).click();
      await expect(page.getByRole('alert')).toContainText('WebM');
    }
    await exportButton.click();
    const download = page.waitForEvent('download');
    await save.click();
    const result = await download;
    expect(result.suggestedFilename()).toBe('spinn.png');
    const file = await result.path();
    const rgb = execFileSync(
      'ffmpeg',
      ['-v', 'error', '-i', file, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'],
      { maxBuffer: 5_000_000 },
    );
    expect(rgb.length).toBe(1080 * 1080 * 4);
    for (const point of [(d: number) => d + 540 * 1080, (d: number) => 540 + d * 1080]) {
      expectRecordEdges((d) => rgb[point(d) * 4 + 3]);
    }
  }
});
