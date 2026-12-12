import { BufferTarget, CanvasSource, Mp4OutputFormat, Output } from 'mediabunny';
import { frame, seconds, storyHeight } from './record';

export async function video(recordCanvas: HTMLCanvasElement) {
  const story = frame(storyHeight);
  const fps = 30;
  const target = new BufferTarget();
  const output = new Output({ format: new Mp4OutputFormat(), target });
  const source = new CanvasSource(story.canvas, { codec: 'avc', bitrate: 8_000_000 });
  output.addVideoTrack(source, { frameRate: fps });
  try {
    await output.start();
    for (let i = 0; i < seconds * fps; i++) {
      story.draw(recordCanvas, i / (seconds * fps));
      await source.add(i / fps, 1 / fps);
    }
    await output.finalize();
    return new Blob([target.buffer!], { type: 'video/mp4' });
  } catch (error) {
    await output.cancel();
    throw error;
  }
}
