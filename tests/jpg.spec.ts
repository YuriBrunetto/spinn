import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';

test('save a square cover before video and after an encoder failure', async ({ page }) => {
  await page.addInitScript(() => Reflect.deleteProperty(window, 'VideoEncoder'));
  await page.goto('/');
  const save = page.getByRole('button', { name: /Save JPG/ });
  for (const attempt of [1, 2]) {
    if (attempt === 2) {
      await page.getByRole('button', { name: /Save video/ }).click();
      await expect(page.getByRole('alert')).toContainText('MP4');
    }
    const download = page.waitForEvent('download');
    await save.click();
    const file = await (await download).path();
    const rgb = execFileSync(
      'ffmpeg',
      ['-v', 'error', '-i', file, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
      { maxBuffer: 4_000_000 },
    );
    expect(rgb.length).toBe(1080 * 1080 * 3);
    for (const point of [(d: number) => d + 540 * 1080, (d: number) => 540 + d * 1080]) {
      for (const d of [60, 1019]) expect(rgb[point(d) * 3]).toBeGreaterThan(40);
      for (const d of [80, 999]) expect(rgb[point(d) * 3]).toBeLessThan(40);
    }
  }
});
