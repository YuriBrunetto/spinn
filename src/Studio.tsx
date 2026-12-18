'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { clampCrop, discRatio, frame, maxZoom, minZoom, record, seconds, width } from './record';
import type { Crop } from './record';

const centeredCrop: Crop = { x: 0, y: 0, zoom: minZoom };

type Point = { x: number; y: number };

function gesture(points: Map<number, Point>) {
  const [first, second] = points.values();
  if (!second) return { center: first, distance: 0 };
  return {
    center: { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
    distance: Math.hypot(first.x - second.x, first.y - second.y),
  };
}

function download(blob: Blob, filename: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}

export default function Studio() {
  const picker = useRef<HTMLInputElement>(null);
  const exportPanel = useRef<HTMLDivElement>(null);
  const progress = useRef<SVGCircleElement>(null);
  const selection = useRef(0);
  const [dragging, setDragging] = useState(false);
  const preview = useRef<HTMLCanvasElement>(null);
  const adjust = useRef<HTMLButtonElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const turns = useRef(0);
  const [current, setCurrent] = useState<{
    canvas: HTMLCanvasElement;
    name: string;
    image?: HTMLImageElement;
    crop: Crop;
  }>();
  const [draft, setDraft] = useState<Crop>();
  const editing = draft !== undefined;
  const wasEditing = useRef(false);
  const recordCanvas = current?.canvas;
  const image = current?.image;
  const previewRecord = useMemo(
    () => draft && image ? record(image, draft) : recordCanvas,
    [draft, image, recordCanvas],
  );
  const [paused, setPaused] = useState(true);
  const [job, setJob] = useState<{ controller: AbortController; name: string }>();
  const [status, setStatus] = useState('');
  const [exportError, setExportError] = useState('');
  const [error, setError] = useState('');
  const base = current?.name.replace(/\.[^.]+$/, '') || 'spinn';

  useEffect(() => {
    setCurrent({ canvas: record(), name: '', crop: centeredCrop });
    setPaused(matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (editing) preview.current?.focus();
    else if (wasEditing.current) adjust.current?.focus();
    wasEditing.current = editing;
  }, [editing]);

  useEffect(() => {
    if (!previewRecord || !preview.current) return;
    const source = previewRecord;
    const painter = frame(width, preview.current);
    function draw() {
      painter.draw(source, editing ? 0 : turns.current);
      if (progress.current) progress.current.style.strokeDashoffset = String(1 - turns.current);
    }
    draw();
    if (paused || editing) return;
    let last = performance.now();
    let animation = requestAnimationFrame(update);
    function update(now: number) {
      turns.current = (turns.current + Math.max(0, now - last) / (seconds * 1000)) % 1;
      last = now;
      draw();
      animation = requestAnimationFrame(update);
    }
    return () => cancelAnimationFrame(animation);
  }, [editing, paused, previewRecord]);

  async function choose(file?: File) {
    if (!file || editing) return;
    const id = ++selection.current;
    const image = new Image();
    image.src = URL.createObjectURL(file);
    try {
      await image.decode();
      if (id !== selection.current) return;
      setCurrent({ canvas: record(image), image, name: file.name, crop: centeredCrop });
      setError('');
      setStatus('');
      setExportError('');
    } catch {
      if (id === selection.current)
        setError('Spinn could not open this image. Previous artwork kept.');
    } finally {
      URL.revokeObjectURL(image.src);
    }
  }

  function beginCrop() {
    if (!current?.image) return;
    selection.current++;
    setDraft(current.crop);
  }

  function endCrop(apply: boolean) {
    if (apply && draft && current && previewRecord) {
      setCurrent({ ...current, crop: draft, canvas: previewRecord });
    }
    pointers.current.clear();
    setDraft(undefined);
  }

  function editCrop(change: (crop: Crop) => Crop) {
    if (!image) return;
    setDraft((crop) => crop && clampCrop(image, change(crop)));
  }

  function pointerPosition(event: PointerEvent<HTMLCanvasElement>): Point {
    const bounds = event.currentTarget.getBoundingClientRect();
    const diameter = bounds.width * discRatio;
    return {
      x: (event.clientX - bounds.left - bounds.width / 2) / diameter,
      y: (event.clientY - bounds.top - bounds.height / 2) / diameter,
    };
  }

  function startGesture(event: PointerEvent<HTMLCanvasElement>) {
    const points = pointers.current;
    if (!editing || event.button !== 0 || points.size >= 2) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    points.set(event.pointerId, pointerPosition(event));
  }

  function moveGesture(event: PointerEvent<HTMLCanvasElement>) {
    const points = pointers.current;
    if (!points.has(event.pointerId)) return;
    const previous = gesture(points);
    points.set(event.pointerId, pointerPosition(event));
    const next = gesture(points);
    editCrop((crop) => {
      const factor = previous.distance && next.distance ? next.distance / previous.distance : 1;
      const zoom = Math.max(minZoom, Math.min(maxZoom, crop.zoom * factor));
      const scale = zoom / crop.zoom;
      return {
        x: (crop.x - previous.center.x) * scale + next.center.x,
        y: (crop.y - previous.center.y) * scale + next.center.y,
        zoom,
      };
    });
  }

  function endGesture(event: PointerEvent<HTMLCanvasElement>) {
    pointers.current.delete(event.pointerId);
  }

  function moveCropWithKeys(event: KeyboardEvent<HTMLCanvasElement>) {
    if (!editing) return;
    const step = event.shiftKey ? 0.05 : 0.01;
    switch (event.key) {
      case 'ArrowLeft': editCrop((crop) => ({ ...crop, x: crop.x - step })); break;
      case 'ArrowRight': editCrop((crop) => ({ ...crop, x: crop.x + step })); break;
      case 'ArrowUp': editCrop((crop) => ({ ...crop, y: crop.y - step })); break;
      case 'ArrowDown': editCrop((crop) => ({ ...crop, y: crop.y + step })); break;
      default: return;
    }
    event.preventDefault();
  }

  function saveCover() {
    if (!recordCanvas) return;
    setExportError('');
    const name = base + '.png';
    const still = frame(width);
    still.draw(recordCanvas, 0);
    still.canvas.toBlob((blob) => {
      if (!blob) return setExportError('Could not create the PNG. Try again.');
      download(blob, name);
      setStatus('Download started for ' + name);
    }, 'image/png');
  }

  async function saveVideo(format: 'webm' | 'mp4') {
    if (!recordCanvas || job) return;
    const controller = new AbortController();
    const name = base + '.' + format;
    setJob({ controller, name });
    setExportError('');
    setStatus('');
    try {
      const { video } = await import('./video');
      const blob = await video(recordCanvas, controller.signal, format);
      controller.signal.throwIfAborted();
      download(blob, name);
      setStatus('Download started for ' + name);
    } catch {
      if (controller.signal.aborted) setStatus('Video export canceled.');
      else {
        const type = format === 'webm' ? 'WebM' : 'MP4';
        setExportError('Could not create the ' + type + '. Try another browser or save the PNG.');
      }
    } finally {
      setJob(undefined);
    }
  }

  const formats = [
    { type: 'PNG', size: 'Square', background: 'Transparent', save: saveCover },
    { type: 'WebM', size: seconds + 's loop', background: 'Transparent', save: () => saveVideo('webm') },
    { type: 'MP4', size: seconds + 's loop', background: 'Black', save: () => saveVideo('mp4') },
  ];

  return (
    <>
      <header>
        <h1>
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <circle cx="16" cy="16" r="13.5" />
            <path d="M6.5 16a9.5 9.5 0 0 1 9.5-9.5M25.5 16a9.5 9.5 0 0 1-9.5 9.5" />
            <circle cx="16" cy="16" r="4" fill="currentColor" />
          </svg>
          Spinn
        </h1>
        <span className="privacy"><Icon path="M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3" />On this device only</span>
        <button className="primary export" popoverTarget="formats" disabled={!recordCanvas || editing}>
          Export <Icon path="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
        </button>
        <div className="exports" id="formats" ref={exportPanel} popover="auto" role="group" aria-label="Export formats">
          {formats.map(({ type, size, background, save }) => (
            <button
              key={type}
              disabled={!recordCanvas || editing || (type !== 'PNG' && !!job)}
              onClick={() => {
                exportPanel.current?.hidePopover();
                save();
              }}
              aria-label={'Save ' + type}
              aria-describedby={'detail-' + type}
            >
              <span>{type}<small id={'detail-' + type}>{size} · {background}</small></span>
              <Icon path="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
            </button>
          ))}
          <p>On this device only</p>
        </div>
      </header>
      <section aria-label="Record studio" onKeyDown={(event) => {
        if (editing && event.key === 'Escape') endCrop(false);
      }}>
        <div className="stage">
          <div
            className="disc"
            data-editing={editing}
            data-dragging={dragging}
            onDragOver={(event) => {
              event.preventDefault();
              if (!editing) setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              choose(event.dataTransfer.files[0]);
            }}
          >
            <canvas
              ref={preview}
              width={width}
              height={width}
              aria-label={editing ? 'Artwork crop' : 'Record preview'}
              aria-describedby={editing ? 'crop-instructions' : undefined}
              tabIndex={editing ? 0 : undefined}
              data-paused={paused || editing}
              onPointerDown={startGesture}
              onPointerMove={moveGesture}
              onPointerUp={endGesture}
              onPointerCancel={endGesture}
              onLostPointerCapture={endGesture}
              onKeyDown={moveCropWithKeys}
            />
          </div>
        </div>
        <input
          type="file"
          accept="image/*"
          hidden
          ref={picker}
          onChange={(event) => {
            choose(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
        {draft ? (
          <div className="crop-controls" aria-label="Artwork controls" role="group">
            <p id="crop-instructions">Drag or use the arrow keys to move the artwork. Pinch or use the slider to zoom.</p>
            <label>
              Zoom
              <input type="range" min={minZoom} max={maxZoom} step="0.01" value={draft.zoom}
                onChange={(event) => {
                  const zoom = event.currentTarget.valueAsNumber;
                  editCrop((crop) => ({
                    x: crop.x * zoom / crop.zoom,
                    y: crop.y * zoom / crop.zoom,
                    zoom,
                  }));
                }}
              />
            </label>
            <div className="crop-actions">
              <button onClick={() => setDraft(centeredCrop)}>Reset crop</button>
              <button onClick={() => endCrop(false)}>Cancel crop</button>
              <button className="primary" onClick={() => endCrop(true)}>Apply crop</button>
            </div>
          </div>
        ) : (
          <div className="controls" role="group" aria-label="Record controls">
            <button
              className="playback"
              disabled={!recordCanvas}
              aria-label={paused ? 'Resume' : 'Pause'}
              title={paused ? 'Resume' : 'Pause'}
              onClick={() => setPaused(!paused)}
            >
              <svg viewBox="0 0 44 44" aria-hidden="true">
                <circle cx="22" cy="22" r="21" fill="none" stroke="#444" strokeWidth="1.5" />
                <circle ref={progress} cx="22" cy="22" r="21" fill="none" stroke="currentColor"
                  strokeWidth="1.5" pathLength="1" strokeDasharray="1" strokeDashoffset="1" transform="rotate(-90 22 22)" />
                <path fill="currentColor" d={paused ? 'M17 14L30 22L17 30Z' : 'M16 15h4v14h-4z M24 15h4v14h-4z'} />
              </svg>
            </button>
            <div className="track" aria-live="polite">
              <span title={current?.name}>{dragging ? 'Drop artwork here' : current?.name || 'Sample record'}</span>
              <small>{seconds}s loop · 30 fps</small>
            </div>
            <button className="primary" disabled={!recordCanvas} onClick={() => picker.current?.click()}>
              <Icon path="M12 16V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
              {image ? 'Replace artwork' : 'Choose artwork'}
            </button>
            {image && (
              <button className="adjust" ref={adjust} onClick={beginCrop} aria-label="Adjust artwork" title="Adjust artwork">
                <Icon path="M6 3v13a2 2 0 0 0 2 2h13M3 6h13a2 2 0 0 1 2 2v13" />
              </button>
            )}
          </div>
        )}
        {error && <p role="alert">{error}</p>}
        <div className="feedback" role="status">
          {job && <div className="progress">
            <span>Preparing {job.name}</span>
            <button onClick={() => job.controller.abort()}>Cancel</button>
          </div>}
          {status && <p>{status}</p>}
        </div>
        {exportError && <p role="alert">{exportError}</p>}
      </section>
    </>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
