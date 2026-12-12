'use client';

import { useEffect, useRef, useState } from 'react';
import { frame, charcoal, record, seconds, width } from './record';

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
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setCurrent({ canvas: record(), name: 'Sample record' });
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
    } catch {
      if (id === selection.current)
        setError('Spinn could not open this image. Choose another file.');
    } finally {
      URL.revokeObjectURL(image.src);
    }
  }

  function saveCover() {
    if (!recordCanvas) return;
    setError('');
    const cover = frame(width);
    cover.draw(recordCanvas, 0);
    cover.canvas.toBlob(
      (blob) => {
        if (blob) download(blob, 'spinn.jpg');
        else setError('Spinn could not create the JPG. Try again.');
      },
      'image/jpeg',
      0.96,
    );
  }

  async function saveVideo() {
    if (!recordCanvas) return;
    setBusy(true);
    setError('');
    try {
      const { video } = await import('./video');
      download(await video(recordCanvas), 'spinn.mp4');
    } catch {
      setError('This browser could not create the MP4. Try another browser or save the JPG.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <figure>
        <div
          className="story"
          style={{ background: charcoal }}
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
        <figcaption>
          <span>{current?.name ?? 'Sample record'}</span>
          <button
            disabled={!recordCanvas}
            className={paused ? 'resume' : 'pause'}
            onClick={() => setPaused(!paused)}
          >
            {paused ? 'Resume' : 'Pause'}
          </button>
        </figcaption>
      </figure>
      <section>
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
        <button className="choose" disabled={!recordCanvas} onClick={() => picker.current?.click()}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 16V3m-6 6 6-6 6 6M4 15v5h16v-5" />
          </svg>
          Choose artwork
        </button>
        <p className="hint">or drop an image onto the record</p>
        <div className="exports">
          <button disabled={!recordCanvas} onClick={saveCover}>
            Save JPG<small>SoundCloud · Square</small>
            <DownloadIcon />
          </button>
          <button disabled={!recordCanvas || busy} onClick={saveVideo}>
            <span>{busy ? 'Preparing video…' : 'Save video'}</span>
            <small>Instagram Stories · 6 sec</small>
            <DownloadIcon />
          </button>
        </div>
        <p role="alert">{error}</p>
        <footer>Artwork and exports stay on this device.</footer>
      </section>
    </>
  );
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3v13m-6-6 6 6 6-6M4 21h16" />
    </svg>
  );
}
