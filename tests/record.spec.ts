import { expectRecordEdges } from './edges';
import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';

test('save a transparent six-second loop with the preview paused', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Resume' })).toBeEnabled();
  const preview = await page.locator('canvas').evaluate((canvas) => {
    const disc = canvas.parentElement!.getBoundingClientRect();
    return {
      ratio: disc.width / disc.height,
      width: canvas.clientWidth / disc.width,
      paused: getComputedStyle(canvas).animationPlayState,
    };
  });
  expect(preview.ratio).toBeCloseTo(1);
  expect(preview.width).toBeCloseTo(1);
  expect(preview.paused).toBe('paused');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: /Save WebM/ }).click();
  await expect(page.getByText('Preparing spinn.webm')).toBeVisible();
  const file = await (await download).path();
  const { streams, format } = JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file], {
      encoding: 'utf8',
    }),
  );
  expect(streams).toHaveLength(1);
  expect(streams[0]).toMatchObject({
    codec_name: 'vp9',
    width: 1080,
    height: 1920,
    tags: { alpha_mode: '1' },
  });
  expect(Number(format.duration)).toBeCloseTo(6);
  const strip = execFileSync('ffmpeg', [
    '-v', 'error', '-c:v', 'libvpx-vp9', '-i', file,
    '-vf', "select='eq(n,0)+eq(n,90)+eq(n,179)',crop=1080:2:0:960",
    '-fps_mode', 'passthrough', '-pix_fmt', 'rgba', '-f', 'rawvideo', '-',
  ]);
  expect(strip.length).toBe(3 * 2160 * 4);
  for (const frame of [0, 1, 2]) {
    expectRecordEdges((x) => strip[(frame * 2160 + x) * 4 + 3]);
  }
});

for (const reducedMotion of ['reduce', 'no-preference'] as const) {
  test(`dropped cover art starts upright and turns clockwise with motion preference ${reducedMotion}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto('/');
    const pause = page.getByRole('button', { name: 'Pause' });
    await expect(page.getByRole('button', { name: 'Choose artwork' })).toBeEnabled();
    const transfer = await page.evaluateHandle(() => {
      const data = new DataTransfer();
      const svg =
        '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="blue"/><rect width="200" height="80" fill="lime"/></svg>';
      data.items.add(new File([svg], 'square.svg', { type: 'image/svg+xml' }));
      return data;
    });
    await page.locator('canvas').dispatchEvent('drop', { dataTransfer: transfer });
    await expect(page.getByText('square.svg')).toBeVisible();
    if (reducedMotion === 'no-preference') {
      await page.waitForFunction(() => {
        const transform = getComputedStyle(document.querySelector('canvas')!).transform;
        return new DOMMatrix(transform).a < -0.995;
      });
      await pause.press('Space');
    }
    await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible();
    const png = page.waitForEvent('download');
    await page.getByRole('button', { name: /Save PNG/ }).click();
    const top = execFileSync('ffmpeg', [
      '-v',
      'error',
      '-i',
      await (await png).path(),
      '-vf',
      'crop=2:2:540:420',
      '-pix_fmt',
      'rgb24',
      '-f',
      'rawvideo',
      '-',
    ]);
    expect(top[1]).toBeGreaterThan(220);
    expect(top[2]).toBeLessThan(35);

    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: /Save WebM/ }).click();
    const file = await (await download).path();
    const frames = execFileSync(
      'ffmpeg',
      [
        '-v',
        'error',
        '-i',
        file,
        '-vf',
        "select='not(mod(n,45))+eq(n,179)',scale=270:480",
        '-fps_mode',
        'passthrough',
        '-pix_fmt',
        'rgb24',
        '-f',
        'rawvideo',
        '-',
      ],
      { maxBuffer: 2_000_000 },
    );
    const points = [
      [135, 210],
      [165, 240],
      [135, 270],
      [105, 240],
      [135, 210],
    ];
    for (const [i, [x, y]] of points.entries()) {
      const offset = (i * 480 + y) * 270 + x;
      expect(frames[offset * 3 + 1]).toBeGreaterThan(220);
      expect(frames[offset * 3 + 2]).toBeLessThan(35);
    }
  });
}

test('cancel the editing loop and save an opaque MP4 for posting', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Save WebM' }).click();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('status')).toContainText('canceled');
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
    codec_name: 'h264', width: 1080, height: 1920, duration: '6.000000',
  });
  const corner = execFileSync('ffmpeg', [
    '-v', 'error', '-i', file, '-frames:v', '1', '-vf', 'crop=2:2:0:0',
    '-pix_fmt', 'rgba', '-f', 'rawvideo', '-',
  ]);
  // H.264 quantization can shift black by a few channel levels.
  expect(Math.max(...corner.subarray(0, 3))).toBeLessThan(5);
  expect(corner[3]).toBe(255);
});

test('the spinning record stays inside the phone viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Pause' })).toBeEnabled();
  const widths = await page.locator('canvas').evaluate((canvas) => {
    const animation = canvas.getAnimations()[0];
    animation.pause();
    return Array.from({ length: 24 }, (_, index) => {
      animation.currentTime = index * 250;
      return document.documentElement.scrollWidth;
    });
  });
  expect(Math.max(...widths)).toBe(390);
});
