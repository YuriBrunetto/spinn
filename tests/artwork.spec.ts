import { expectRecordEdges } from './edges';
import { execFileSync } from 'node:child_process';
import { test, expect } from '@playwright/test';

test('a corrupt replacement preserves the centered crop and save controls', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Choose artwork' })).toBeEnabled();
  const picker = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Choose artwork' }).press('Enter');
  const image = Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="200"><rect width="600" height="200" fill="red"/><rect x="200" width="200" height="200" fill="lime"/></svg>',
  );
  await (await picker).setFiles({ name: 'wide.svg', mimeType: 'image/svg+xml', buffer: image });
  await expect(page.getByText('wide.svg')).toBeVisible();
  const pixels = () =>
    page
      .locator('canvas')
      .evaluate((canvas: HTMLCanvasElement) =>
        [385, 695].map((x) => [...canvas.getContext('2d')!.getImageData(x, 540, 1, 1).data]),
      );
  expect(await pixels()).toEqual([
    [0, 255, 0, 255],
    [0, 255, 0, 255],
  ]);
  await page
    .locator('input')
    .setInputFiles({ name: 'bad.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('bad') });
  await expect(page.getByRole('alert')).toContainText('could not open');
  expect(await pixels()).toEqual([
    [0, 255, 0, 255],
    [0, 255, 0, 255],
  ]);
  for (const type of ['PNG', 'WebM']) {
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: `Save ${type}` }).click();
    const file = await (await download).path();
    const strip = execFileSync('ffmpeg', [
      '-v',
      'error',
      ...(type === 'WebM' ? ['-c:v', 'libvpx-vp9'] : []),
      '-i',
      file,
      '-frames:v',
      '1',
      '-vf',
      'crop=1080:2:0:(ih-2)/2',
      '-pix_fmt',
      'rgba',
      '-f',
      'rawvideo',
      '-',
    ]);
    for (const x of [385, 695]) expect(strip[x * 4 + 1]).toBeGreaterThan(225);
    expectRecordEdges((x) => strip[x * 4 + 3]);
  }
});
