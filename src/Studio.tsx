'use client';

import { useEffect, useRef, useState } from 'react';
import { record, seconds, width } from './record';

function download(blob: Blob, filename: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}

export default function Studio() {
  const picker = useRef<HTMLInputElement>(null);
  const selection = useRef(0);
  const [dragging, setDragging] = useState(false);
  const preview = useRef<HTMLCanvasElement>(null);
  const [current, setCurrent] = useState<{ canvas: HTMLCanvasElement; name: string }>();
  const recordCanvas = current?.canvas;
  const [paused, setPaused] = useState(true);
  const [job, setJob] = useState<{ controller: AbortController; name: string }>();
  const [status, setStatus] = useState('');
  const [exportError, setExportError] = useState('');
  const [error, setError] = useState('');
  const base = current?.name.replace(/\.[^.]+$/, '') || 'spinn';

  useEffect(() => {
    setCurrent({ canvas: record(), name: '' });
    setPaused(matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    const ctx = preview.current!.getContext('2d')!;
    ctx.clearRect(0, 0, width, width);
    if (recordCanvas) ctx.drawImage(recordCanvas, 0, 0);
  }, [recordCanvas]);

  async function choose(file?: File) {
    if (!file) return;
    const id = ++selection.current;
    const image = new Image();
    image.src = URL.createObjectURL(file);
    try {
      await image.decode();
      if (id !== selection.current) return;
      setCurrent({ canvas: record(image), name: file.name });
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

  function saveCover() {
    if (!recordCanvas) return;
    setExportError('');
    const name = base + '.png';
    recordCanvas.toBlob((blob) => {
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

  const exports = [
    { type: 'PNG', size: 'Square', background: 'Transparent', save: saveCover },
    { type: 'WebM', size: '6s loop', background: 'Transparent', save: () => saveVideo('webm') },
    { type: 'MP4', size: '6s loop', background: 'Black', save: () => saveVideo('mp4') },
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
        <span><Icon path="M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3" />On this device only</span>
      </header>
      <section aria-label="Record studio">
        <figure>
          <div
            className="disc"
            data-dragging={dragging}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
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
              aria-label="Vinyl record"
              style={{
                animationDuration: seconds + 's',
                animationPlayState: paused ? 'paused' : 'running',
              }}
            />
          </div>
          <figcaption aria-live="polite" title={current?.name}>
            {dragging ? 'Drop artwork here' : current?.name || 'Sample record'}
          </figcaption>
        </figure>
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
        <div className="controls">
          <button
            className="playback"
            disabled={!recordCanvas}
            aria-label={paused ? 'Resume' : 'Pause'}
            title={paused ? 'Resume' : 'Pause'}
            onClick={() => setPaused(!paused)}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d={paused ? 'M7 4L20 12L7 20Z' : 'M6 5H10V19H6ZM14 5H18V19H14Z'} />
            </svg>
          </button>
          <button className="choose" disabled={!recordCanvas} onClick={() => picker.current?.click()}>
            <Icon path="M12 16V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
            Choose artwork
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
        <p className="hint">or drop an image onto the record</p>
        <div className="exports">
          {exports.map(({ type, size, background, save }) => (
            <button
              key={type}
              disabled={!recordCanvas || (type !== 'PNG' && !!job)}
              onClick={save}
              aria-label={'Save ' + type}
              aria-describedby={'detail-' + type}
            >
              <span><Icon path="M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />{type}</span>
              <small id={'detail-' + type}>
                {size}<i> · </i>{background}
              </small>
            </button>
          ))}
        </div>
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
