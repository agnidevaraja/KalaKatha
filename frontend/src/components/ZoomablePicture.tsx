import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Minus, Plus, ResetBatch } from './ArchivalIcons';

interface ZoomablePictureProps {
  /** The full-size picture. It replaces the preview as soon as it has loaded. */
  src: string;
  preview: string;
  alt: string;
  className?: string;
}

interface View {
  scale: number;
  x: number;
  y: number;
}

const FITTED: View = { scale: 1, x: 0, y: 0 };
const MAX_SCALE = 6;
const BUTTON_STEP = 1.5;
const ARROW_STEP = 60;

/** A picture in a fixed frame that can be made larger and moved around with buttons, wheel, keys or touch. */
export const ZoomablePicture: React.FC<ZoomablePictureProps> = ({ src, preview, alt, className = '' }) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const [view, setView] = useState<View>(FITTED);
  const [shownSrc, setShownSrc] = useState(preview);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    setView(FITTED);
    setShownSrc(preview);
    const full = new Image();
    full.onload = () => {
      if (isCurrent) setShownSrc(src);
    };
    full.src = src;
    return () => {
      isCurrent = false;
    };
  }, [src, preview]);

  /** Keeps the edges of the picture from being dragged into the frame. */
  const keepInFrame = useCallback((next: View): View => {
    const frame = frameRef.current;
    const image = imageRef.current;
    if (!frame || !image || next.scale <= 1) return FITTED;
    const { clientWidth: width, clientHeight: height } = frame;
    const ratio = image.naturalWidth && image.naturalHeight ? image.naturalWidth / image.naturalHeight : width / height;
    const fittedWidth = Math.min(width, height * ratio);
    const maxX = Math.max(0, (fittedWidth * next.scale - width) / 2);
    const maxY = Math.max(0, ((fittedWidth / ratio) * next.scale - height) / 2);
    return {
      scale: next.scale,
      x: Math.min(maxX, Math.max(-maxX, next.x)),
      y: Math.min(maxY, Math.max(-maxY, next.y)),
    };
  }, []);

  /** Zooms while the point under the pointer stays where it is. Without a point, the middle stays. */
  const zoomBy = useCallback(
    (factor: number, client?: { x: number; y: number }) => {
      const box = frameRef.current?.getBoundingClientRect();
      const px = client && box ? client.x - box.left - box.width / 2 : 0;
      const py = client && box ? client.y - box.top - box.height / 2 : 0;
      setView((current) => {
        const scale = Math.min(MAX_SCALE, Math.max(1, current.scale * factor));
        const change = scale / current.scale;
        return keepInFrame({
          scale,
          x: px - (px - current.x) * change,
          y: py - (py - current.y) * change,
        });
      });
    },
    [keepInFrame]
  );

  const moveBy = useCallback(
    (dx: number, dy: number) =>
      setView((current) => keepInFrame({ ...current, x: current.x + dx, y: current.y + dy })),
    [keepInFrame]
  );

  // React listens to the wheel passively, so the page could not be kept still from an onWheel prop
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const pixels = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      zoomBy(Math.exp(-Math.max(-150, Math.min(150, pixels)) * 0.002), { x: e.clientX, y: e.clientY });
    };
    frame.addEventListener('wheel', handleWheel, { passive: false });
    return () => frame.removeEventListener('wheel', handleWheel);
  }, [zoomBy]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new ResizeObserver(() => setView((current) => keepInFrame(current)));
    observer.observe(frame);
    return () => observer.disconnect();
  }, [keepInFrame]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const pointers = pointersRef.current;
    const previous = pointers.get(e.pointerId);
    if (!previous) return;
    const next = { x: e.clientX, y: e.clientY };
    const other = [...pointers].find(([id]) => id !== e.pointerId)?.[1];
    pointers.set(e.pointerId, next);
    if (other) {
      const before = Math.hypot(previous.x - other.x, previous.y - other.y);
      const after = Math.hypot(next.x - other.x, next.y - other.y);
      if (before > 0) zoomBy(after / before, { x: (next.x + other.x) / 2, y: (next.y + other.y) / 2 });
      moveBy((next.x - previous.x) / 2, (next.y - previous.y) / 2);
    } else {
      moveBy(next.x - previous.x, next.y - previous.y);
    }
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size === 0) setIsDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [ARROW_STEP, 0],
      ArrowRight: [-ARROW_STEP, 0],
      ArrowUp: [0, ARROW_STEP],
      ArrowDown: [0, -ARROW_STEP],
    };
    if (e.key === '+' || e.key === '=') zoomBy(BUTTON_STEP);
    else if (e.key === '-') zoomBy(1 / BUTTON_STEP);
    else if (e.key === '0') setView(FITTED);
    else if (moves[e.key] && isZoomed) moveBy(...moves[e.key]);
    else return;
    e.preventDefault();
  };

  const isZoomed = view.scale > 1;
  const button =
    'w-11 h-11 flex items-center justify-center text-[#FAF6EE] cursor-pointer transition-colors hover:bg-white/15 focus-visible:bg-white/20 aria-disabled:opacity-40 aria-disabled:cursor-default';

  return (
    <div className={`relative overflow-hidden bg-[#0D0C0B] ${className}`} onKeyDown={handleKeyDown}>
      <div
        ref={frameRef}
        tabIndex={0}
        role="group"
        aria-label={`${alt}. Use plus and minus to zoom and the arrow keys to move.`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        style={{ touchAction: isZoomed ? 'none' : 'pan-y' }}
        className={`absolute inset-0 overflow-hidden select-none focus-visible:-outline-offset-4 ${
          isZoomed ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''
        }`}
      >
        <img
          ref={imageRef}
          src={shownSrc}
          alt={alt}
          draggable={false}
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
          className={`w-full h-full object-contain pointer-events-none ${
            isDragging ? '' : 'transition-transform duration-150 ease-out'
          }`}
        />
      </div>
      <div className="absolute left-3 bottom-3 flex items-center rounded-lg overflow-hidden bg-[#0D0C0B]/80 shadow-lg">
        <button
          type="button"
          onClick={() => zoomBy(1 / BUTTON_STEP)}
          aria-disabled={!isZoomed}
          aria-label="Zoom out"
          title="Zoom out"
          className={button}
        >
          <Minus size={20} monochrome />
        </button>
        <span role="status" className="min-w-13 text-center text-sm font-semibold text-[#FAF6EE]">
          {Math.round(view.scale * 100)}%
        </span>
        <button
          type="button"
          onClick={() => zoomBy(BUTTON_STEP)}
          aria-disabled={view.scale >= MAX_SCALE}
          aria-label="Zoom in"
          title="Zoom in"
          className={button}
        >
          <Plus size={20} monochrome />
        </button>
        <button
          type="button"
          onClick={() => setView(FITTED)}
          aria-disabled={!isZoomed}
          aria-label="Reset zoom"
          title="Reset zoom"
          className={button}
        >
          <ResetBatch size={20} monochrome />
        </button>
      </div>
    </div>
  );
};
