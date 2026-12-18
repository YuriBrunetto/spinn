import { expectRecordEdges } from './edges';
import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';

test('save a transparent 15-second loop from a paused preview', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const canvas = page.locator('canvas');
  await expect(page.getByRole('button', { name: 'Resume' })).toBeEnabled();
  await expect(canvas).toHaveAttribute('data-paused', 'true');
  const transfer = await page.evaluateHandle(() => {
    const data = new DataTransfer();
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="blue"/><rect width="200" height="80" fill="lime"/></svg>';
    data.items.add(new File([svg], 'square.svg', { type: 'image/svg+xml' }));
    return data;
  });
  await canvas.dispatchEvent('drop', { dataTransfer: transfer });
  await expect(page.getByText('square.svg')).toBeVisible();
  const topPixel = () => canvas.evaluate((element: HTMLCanvasElement) =>
    element.getContext('2d')!.getImageData(540, 240, 1, 1).data[1],
  );
  await expect.poll(topPixel).toBeGreaterThan(220);
  await page.getByRole('button', { name: 'Resume' }).press('Space');
  await expect(canvas).toHaveAttribute('data-paused', 'false');
  await expect.poll(topPixel, { timeout: 6000 }).toBeLessThan(35);
  await page.getByRole('button', { name: 'Pause' }).press('Space');
  await expect(canvas).toHaveAttribute('data-paused', 'true');

  const exportButton = page.getByRole('button', { name: 'Export', exact: true });
  await exportButton.click();
  const png = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save PNG' }).click();
  const top = execFileSync('ffmpeg', [
    '-v', 'error', '-i', await (await png).path(),
    '-vf', 'crop=2:2:540:240', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-',
  ]);
  expect(top[1]).toBeGreaterThan(220);
  expect(top[2]).toBeLessThan(35);

  await exportButton.click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save WebM' }).click();
  await expect(page.getByText('Preparing square.webm')).toBeVisible();
  const file = await (await download).path();
  const { streams, format } = JSON.parse(execFileSync('ffprobe', [
    '-v', 'error', '-count_packets', '-show_streams', '-show_format', '-of', 'json', file,
  ], { encoding: 'utf8' }));
  expect(streams).toHaveLength(1);
  expect(streams[0]).toMatchObject({
    codec_name: 'vp9',
    width: 1080,
    height: 1920,
    nb_read_packets: '450',
    tags: { alpha_mode: '1' },
  });
  expect(Number(format.duration)).toBeCloseTo(15, 1);

  const frames = execFileSync('ffmpeg', [
    '-v', 'error', '-c:v', 'libvpx-vp9', '-i', file,
    '-vf', "select='eq(n,0)+eq(n,113)+eq(n,225)+eq(n,338)+eq(n,449)',scale=270:480",
    '-fps_mode', 'passthrough', '-pix_fmt', 'rgba', '-f', 'rawvideo', '-',
  ], { maxBuffer: 3_000_000 });
  expect(frames.length).toBe(5 * 270 * 480 * 4);
  const points = [[135, 165], [210, 240], [135, 315], [60, 240], [135, 165]];
  for (const [frame, [x, y]] of points.entries()) {
    const offset = ((frame * 480 + y) * 270 + x) * 4;
    expect(frames[offset + 1]).toBeGreaterThan(220);
    expect(frames[offset + 2]).toBeLessThan(35);
  }

  const strip = execFileSync('ffmpeg', [
    '-v', 'error', '-c:v', 'libvpx-vp9', '-i', file,
    '-frames:v', '1', '-vf', 'crop=1080:2:0:960',
    '-pix_fmt', 'rgba', '-f', 'rawvideo', '-',
  ]);
  expectRecordEdges((x) => strip[x * 4 + 3]);
});

test('cancel a video export and save an opaque MP4', async ({ page }) => {
  await page.goto('/');
  const exportButton = page.getByRole('button', { name: 'Export', exact: true });
  await exportButton.click();
  await page.getByRole('button', { name: 'Save WebM' }).click();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('canceled');
  await exportButton.click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save MP4' }).click();
  const result = await download;
  expect(result.suggestedFilename()).toBe('spinn.mp4');
  const file = await result.path();
  const { streams } = JSON.parse(execFileSync('ffprobe', [
    '-v', 'error', '-show_streams', '-of', 'json', file,
  ], { encoding: 'utf8' }));
  expect(streams).toHaveLength(1);
  expect(streams[0]).toMatchObject({
    codec_name: 'h264', width: 1080, height: 1920, nb_frames: '450',
  });
  expect(Number(streams[0].duration)).toBeCloseTo(15, 1);
  const strip = execFileSync('ffmpeg', [
    '-v', 'error', '-i', file, '-frames:v', '1', '-vf', 'crop=1080:2:0:960',
    '-pix_fmt', 'rgba', '-f', 'rawvideo', '-',
  ]);
  for (const x of [0, 540]) {
    const pixel = strip.subarray(x * 4, x * 4 + 4);
    expect(Math.max(...pixel.subarray(0, 3))).toBeLessThan(10);
    expect(pixel[3]).toBe(255);
  }
});

test('the spinning record stays inside the phone viewport', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Pause' })).toBeEnabled();
  await expect(page.getByText(/15s loop\s*·\s*30 fps/)).toBeVisible();
  const preview = await page.locator('canvas').evaluate((canvas) => {
    const rect = canvas.getBoundingClientRect();
    return {
      left: rect.left,
      right: rect.right,
      canvasRatio: rect.width / rect.height,
      pageWidth: document.documentElement.scrollWidth,
    };
  });
  expect(preview.left).toBeGreaterThanOrEqual(0);
  expect(preview.right).toBeLessThanOrEqual(390);
  expect(preview.canvasRatio).toBeCloseTo(1);
  expect(preview.pageWidth).toBe(390);
});

test('dismiss and reopen the export menu', async ({ page }) => {
  await page.goto('/');
  const exportButton = page.getByRole('button', { name: 'Export', exact: true });
  const savePng = page.getByRole('button', { name: 'Save PNG' });
  await expect(exportButton).toBeEnabled();
  await expect(savePng).toBeHidden();
  await exportButton.press('Enter');
  await expect(savePng).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(savePng).toBeHidden();
  await exportButton.click();
  await expect(savePng).toBeVisible();
});
