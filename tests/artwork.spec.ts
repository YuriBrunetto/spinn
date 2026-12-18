import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';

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
  await expect(page.getByRole('button', { name: 'Replace artwork' })).toBeEnabled();
  const pixels = () =>
    page
      .locator('canvas')
      .evaluate((canvas: HTMLCanvasElement) =>
        [385, 695].map((x) => [...canvas.getContext('2d')!.getImageData(x, 540, 1, 1).data]),
      );
  const centeredCrop = await pixels();
  for (const pixel of centeredCrop) {
    expect(pixel[1]).toBeGreaterThan(225);
    expect(Math.max(pixel[0], pixel[2])).toBeLessThan(35);
    expect(pixel[3]).toBe(255);
  }
  await page
    .locator('input')
    .setInputFiles({ name: 'bad.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('bad') });
  await expect(page.getByRole('alert')).toContainText('could not open');
  expect(await pixels()).toEqual(centeredCrop);
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  for (const type of ['PNG', 'WebM', 'MP4']) {
    await expect(page.getByRole('button', { name: `Save ${type}` })).toBeEnabled();
  }
});

test('adjust the crop, apply it, then cancel a reset', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Choose artwork' })).toBeEnabled();
  const image = Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="blue"/><rect width="100" height="200" fill="lime"/></svg>',
  );
  await page.locator('input[type=file]').setInputFiles({
    name: 'split.svg', mimeType: 'image/svg+xml', buffer: image,
  });
  const canvas = page.locator('canvas');
  const adjust = page.getByRole('button', { name: 'Adjust artwork' });
  const exportButton = page.getByRole('button', { name: 'Export', exact: true });
  const greenAt = (x: number) => canvas.evaluate((element: HTMLCanvasElement, x) =>
    element.getContext('2d')!.getImageData(x, 540, 1, 1).data[1], x,
  );
  await expect.poll(() => greenAt(590)).toBeLessThan(35);
  await adjust.click();
  const zoom = page.getByRole('slider', { name: 'Zoom' });
  await expect(zoom).toBeVisible();
  await expect(exportButton).toBeDisabled();
  await zoom.press('End');
  await expect.poll(async () => Number(await zoom.inputValue())).toBeGreaterThan(1);
  const bounds = (await canvas.boundingBox())!;
  await page.mouse.move(bounds.x + 0.55 * bounds.width, bounds.y + 0.5 * bounds.height);
  await page.mouse.down();
  await page.mouse.move(bounds.x + 0.75 * bounds.width, bounds.y + 0.5 * bounds.height, { steps: 5 });
  await page.mouse.up();
  await expect.poll(() => greenAt(590)).toBeGreaterThan(220);
  await page.getByRole('button', { name: 'Apply crop' }).click();
  await expect(zoom).toBeHidden();
  await expect.poll(() => greenAt(590)).toBeGreaterThan(220);

  await adjust.click();
  await page.getByRole('button', { name: 'Reset crop' }).click();
  await expect(zoom).toHaveValue('1');
  await expect.poll(() => greenAt(590)).toBeLessThan(35);
  await page.getByRole('button', { name: 'Cancel crop' }).click();
  await expect(zoom).toBeHidden();
  await expect.poll(() => greenAt(590)).toBeGreaterThan(220);

  await exportButton.click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save PNG' }).click();
  await expect(page.getByRole('button', { name: 'Save PNG' })).toBeHidden();
  const pixel = execFileSync('ffmpeg', [
    '-v', 'error', '-i', await (await download).path(),
    '-vf', 'crop=2:2:590:540', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-',
  ]);
  expect(pixel[1]).toBeGreaterThan(220);
  expect(pixel[2]).toBeLessThan(35);
});
