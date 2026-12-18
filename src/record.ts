export const width = 1080;
export const storyHeight = 1920;
export const seconds = 15;
export const discRatio = 0.82;
export const minZoom = 1;
export const maxZoom = 4;

const diameter = width * discRatio;
const radius = diameter / 2;
const holeRadius = radius * 0.075;

// Offsets are fractions of the disc diameter, measured from the center.
export type Crop = { x: number; y: number; zoom: number };

export function clampCrop(image: HTMLImageElement, crop: Crop): Crop {
  const { naturalWidth: w, naturalHeight: h } = image;
  const side = Math.min(w, h);
  if (!side) throw new Error('Empty image');
  const zoom = Math.max(minZoom, Math.min(maxZoom, crop.zoom));
  function constrain(offset: number, size: number) {
    const limit = (size * zoom / side - 1) / 2;
    return Math.max(-limit, Math.min(limit, offset));
  }
  return { x: constrain(crop.x, w), y: constrain(crop.y, h), zoom };
}

function canvas(width: number, height: number) {
  const surface = document.createElement('canvas');
  surface.width = width;
  surface.height = height;
  return surface.getContext('2d')!;
}

function sampleArtwork(ctx: CanvasRenderingContext2D) {
  const bands = [
    [0.21, '#ffb54c'],
    [0.16, '#ff5443'],
    [0.08, '#411969'],
  ] as const;
  const radius = Math.hypot(0.9, 1.15) * diameter;
  for (let repeat = 4; repeat >= 0; repeat--) {
    for (const [end, color] of bands) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(
        -0.4 * diameter,
        0.65 * diameter,
        radius * (repeat * 0.21 + end),
        0,
        2 * Math.PI,
      );
      ctx.fill();
    }
  }
  ctx.fillStyle = '#fff790';
  ctx.beginPath();
  ctx.arc(0.18 * diameter, -0.22 * diameter, 0.13 * diameter, 0, 2 * Math.PI);
  ctx.fill();
}

// Reuse the same paper fibers and flecks for every crop and every frame.
let paper: HTMLCanvasElement | undefined;
function paperTexture() {
  if (paper) return paper;
  const ctx = canvas(width, width);
  let seed = 37;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  }
  for (const [size, strength] of [[width, 22], [360, 10], [64, 6]]) {
    const layer = canvas(size, size);
    const grain = layer.createImageData(size, size);
    for (let i = 0; i < grain.data.length; i += 4) {
      const value = random() + random() - 1;
      if (value > 0) grain.data.fill(255, i, i + 3);
      grain.data[i + 3] = Math.abs(value) * strength;
    }
    layer.putImageData(grain, 0, 0);
    ctx.drawImage(layer.canvas, 0, 0, width, width);
  }
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = random() < 0.8 ? '#fffbe842' : '#261b1024';
    ctx.beginPath();
    ctx.ellipse(random() * width, random() * width, 0.5 + random() ** 4 * 4,
      0.3 + random(), random() * Math.PI, 0, 2 * Math.PI);
    ctx.fill();
  }
  paper = ctx.canvas;
  return paper;
}

export function record(image?: HTMLImageElement, crop: Crop = { x: 0, y: 0, zoom: 1 }) {
  const ctx = canvas(width, width);
  ctx.translate(width / 2, width / 2);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.moveTo(holeRadius, 0);
  ctx.arc(0, 0, holeRadius, 0, Math.PI * 2);
  ctx.clip('evenodd');
  if (image) {
    const { x, y, zoom } = clampCrop(image, crop);
    const { naturalWidth: w, naturalHeight: h } = image;
    const side = Math.min(w, h) / zoom;
    // Transparent artwork reveals the paper beneath the ink.
    ctx.fillStyle = '#fff';
    ctx.fillRect(-radius, -radius, diameter, diameter);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, (w - side) / 2 - x * side, (h - side) / 2 - y * side,
      side, side, -radius, -radius, diameter, diameter);
  } else {
    sampleArtwork(ctx);
  }
  ctx.drawImage(paperTexture(), -width / 2, -width / 2);
  return ctx.canvas;
}

// Opposite sides of the raised ring catch the light at different angles.
function emboss(ctx: CanvasRenderingContext2D, r: number, depth: number) {
  const light = ctx.createLinearGradient(-r, -r, r, r);
  light.addColorStop(0, 'rgba(255,255,255,0.65)');
  light.addColorStop(0.5, 'rgba(255,255,255,0)');
  light.addColorStop(0.5, 'rgba(0,0,0,0)');
  light.addColorStop(1, 'rgba(0,0,0,0.48)');
  ctx.strokeStyle = light;
  ctx.lineWidth = depth;
  for (const edge of [r + depth / 2, r - depth / 2]) {
    ctx.beginPath();
    ctx.arc(0, 0, edge, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(Math.PI);
  }
}

export function frame(height: number, surface?: HTMLCanvasElement) {
  const ctx = surface ? surface.getContext('2d')! : canvas(width, height);
  return {
    canvas: ctx.canvas,
    draw(recordCanvas: HTMLCanvasElement, turns: number) {
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.save();
      ctx.rotate(turns * Math.PI * 2);
      ctx.drawImage(recordCanvas, -width / 2, -width / 2);
      ctx.restore();
      emboss(ctx, radius / 3, 2.5);
      emboss(ctx, holeRadius + 1.5, 1.5);
      ctx.restore();
    },
  };
}
