import { BufferTarget, CanvasSource, Mp4OutputFormat, Output, WebMOutputFormat } from 'mediabunny';
import { frame, seconds, storyHeight } from './record';

export async function video(
  recordCanvas: HTMLCanvasElement,
  signal?: AbortSignal,
  format: 'webm' | 'mp4' = 'webm',
) {
  signal?.throwIfAborted();
  const story = frame(storyHeight);
  const fps = 30;
  const target = new BufferTarget();
  const transparent = format === 'webm';
  const context = story.canvas.getContext('2d')!;
  const output = new Output({
    format: transparent ? new WebMOutputFormat() : new Mp4OutputFormat(),
    target,
  });
  const source = new CanvasSource(story.canvas, {
    codec: transparent ? 'vp9' : 'avc',
    bitrate: 8_000_000,
    alpha: transparent ? 'keep' : 'discard',
  });
  output.addVideoTrack(source, { frameRate: fps });
  try {
    await output.start();
    for (let i = 0; i < seconds * fps; i++) {
      signal?.throwIfAborted();
      story.draw(recordCanvas, i / (seconds * fps));
      if (!transparent) {
        context.save();
        context.globalCompositeOperation = 'destination-over';
        context.fillStyle = '#000';
        context.fillRect(0, 0, story.canvas.width, story.canvas.height);
        context.restore();
      }
      // WebKit skipped the first VP9 delta frame at 33 ms. Keep this keyframe until the loop test passes without it.
      await source.add(i / fps, 1 / fps, transparent && i === 1 ? { keyFrame: true } : undefined);
    }
    signal?.throwIfAborted();
    await output.finalize();
  } catch (error) {
    await output.cancel();
    throw error;
  }
  signal?.throwIfAborted();
  return new Blob([target.buffer!], { type: `video/${format}` });
}
