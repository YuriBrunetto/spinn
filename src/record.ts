export const width = 1080;
export const storyHeight = 1920;
export const seconds = 6;
export const charcoal = '#343331';

const labelRadius = 181;
const labelDiameter = labelRadius * 2;

function canvas(width: number, height: number) {
  const surface = document.createElement('canvas');
  surface.width = width;
  surface.height = height;
  return surface.getContext('2d')!;
}

// A miniature sunset print for the sample center label.
function sunset() {
  const ctx = canvas(labelDiameter, labelDiameter);
  ctx.translate(labelRadius, labelRadius);
  ctx.fillStyle = '#ff6534';
  ctx.fillRect(-200, -200, 400, 400);
  ctx.fillStyle = '#ffe498';
  ctx.beginPath();
  ctx.arc(49, -63, 80, 0, Math.PI * 2);
  ctx.fill();
  for (const [index, color] of ['#e43423', '#832041', '#41205e', '#141638'].entries()) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-200, 200);
    for (let x = -200; x <= 200; x++) {
      const y = index * 41 + 38 * Math.sin(x / 74 + index) + 9 * Math.sin(x / 24 + index);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(200, 200);
    ctx.fill();
  }
  const print = ctx.getImageData(0, 0, labelDiameter, labelDiameter);
  let seed = 1;
  for (let i = 0; i < print.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const grain = (seed / 2147483647) * 42 - 21;
    for (let j = 0; j < 3; j++) print.data[i + j] += grain;
  }
  ctx.putImageData(print, 0, 0);
  return ctx.canvas;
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
  for (let r = 206; r < 458; r += 4.2) {
    circle(r);
    ctx.strokeStyle = 'rgba(200,195,185,' + (0.11 + 0.05 * Math.sin(r * 3.8)) + ')';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (r % 60 < 4.2) r += 6;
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
    ctx.drawImage(sunset(), -labelRadius, -labelRadius);
  }
  ctx.restore();
  circle(13);
  ctx.fillStyle = charcoal;
  ctx.fill();
  ctx.strokeStyle = '#161312';
  ctx.stroke();
  return ctx.canvas;
}

export function frame(height: number) {
  const ctx = canvas(width, height);
  return {
    canvas: ctx.canvas,
    draw(recordCanvas: HTMLCanvasElement, turns: number) {
      ctx.fillStyle = charcoal;
      ctx.fillRect(0, 0, width, height);
      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.rotate(turns * Math.PI * 2);
      ctx.drawImage(recordCanvas, -width / 2, -width / 2);
      ctx.restore();
    },
  };
}
