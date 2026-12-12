import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';

test('save a silent six-second Story with the preview paused', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Resume' })).toBeEnabled();
  const preview = await page.locator('canvas').evaluate((canvas) => {
    const story = canvas.parentElement!.getBoundingClientRect();
    return {
      ratio: story.width / story.height,
      width: canvas.clientWidth / story.width,
      paused: getComputedStyle(canvas).animationPlayState,
    };
  });
  expect(preview.ratio).toBeCloseTo(9 / 16);
  expect(preview.width).toBeCloseTo(1);
  expect(preview.paused).toBe('paused');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: /Save video/ }).click();
  await expect(page.getByText('Preparing video…')).toBeVisible();
  const file = await (await download).path();
  const { streams } = JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', file], {
      encoding: 'utf8',
    }),
  );
  expect(streams).toHaveLength(1);
  expect(streams[0]).toMatchObject({
    codec_name: 'h264',
    width: 1080,
    height: 1920,
    duration: '6.000000',
  });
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
    const jpg = page.waitForEvent('download');
    await page.getByRole('button', { name: /Save JPG/ }).click();
    const top = execFileSync('ffmpeg', [
      '-v',
      'error',
      '-i',
      await (await jpg).path(),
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
    await page.getByRole('button', { name: /Save video/ }).click();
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
