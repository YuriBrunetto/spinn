export const width = 1080;
export const storyHeight = 1920;
export const seconds = 6;

const labelRadius = 181;
const labelDiameter = labelRadius * 2;

function canvas(width: number, height: number) {
  const surface = document.createElement('canvas');
  surface.width = width;
  surface.height = height;
  return surface.getContext('2d')!;
}

function sampleLabel(ctx: CanvasRenderingContext2D) {
  const bands = [
    [0.21, '#ffb54c'],
    [0.16, '#ff5443'],
    [0.08, '#411969'],
  ] as const;
  const radius = Math.hypot(0.9, 1.15) * labelDiameter;
  for (let repeat = 4; repeat >= 0; repeat--) {
    for (const [end, color] of bands) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(
        -0.4 * labelDiameter,
        0.65 * labelDiameter,
        radius * (repeat * 0.21 + end),
        0,
        2 * Math.PI,
      );
      ctx.fill();
    }
  }
  ctx.fillStyle = '#fff790';
  ctx.beginPath();
  ctx.arc(0.18 * labelDiameter, -0.22 * labelDiameter, 0.13 * labelDiameter, 0, 2 * Math.PI);
  ctx.fill();
}

export function record(image?: HTMLImageElement) {
  const ctx = canvas(width, width);
  ctx.translate(width / 2, width / 2);
  function circle(radius: number) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
  }
  circle(465);
  ctx.fillStyle = '#090909';
  ctx.fill();
  ctx.strokeStyle = '#77736c';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let r = 206; r < 458; r += 7.5) {
    circle(r);
    ctx.strokeStyle = 'rgba(200,195,185,' + (0.11 + 0.05 * Math.sin(r * 3.8)) + ')';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (r % 60 < 7.5) r += 6;
  }
  const sheen = ctx.createConicGradient(-0.45, 0, 0);
  for (const start of [0, 0.5]) {
    for (const [offset, alpha] of [
      [0, 0],
      [0.126, 0.03],
      [0.166, 0.19],
      [0.21, 0.04],
      [0.29, 0],
      [0.39, 0.05],
      [0.5, 0],
    ]) {
      sheen.addColorStop(start + offset, 'rgba(255,249,242,' + alpha + ')');
    }
  }
  circle(461);
  ctx.fillStyle = sheen;
  ctx.fill();
  circle(labelRadius);
  ctx.save();
  ctx.clip();
  if (image) {
    const { naturalWidth: w, naturalHeight: h } = image;
    const side = Math.min(w, h);
    if (!side) throw new Error('Empty image');
    ctx.drawImage(
      image,
      (w - side) / 2,
      (h - side) / 2,
      side,
      side,
      -labelRadius,
      -labelRadius,
      labelDiameter,
      labelDiameter,
    );
  } else {
    sampleLabel(ctx);
  }
  ctx.restore();
  circle(13);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000';
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = '#161312';
  ctx.stroke();
  return ctx.canvas;
}

export function frame(height: number) {
  const ctx = canvas(width, height);
  return {
    canvas: ctx.canvas,
    draw(recordCanvas: HTMLCanvasElement, turns: number) {
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.rotate(turns * Math.PI * 2);
      ctx.drawImage(recordCanvas, -width / 2, -width / 2);
      ctx.restore();
    },
  };
}
