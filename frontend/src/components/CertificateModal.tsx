import React, { useEffect, useRef, useState } from 'react';
import { CloseX } from './ArchivalIcons';
import { iconButton, primaryButton, quietButton } from '../lib/ui';
import { CERTIFICATE_TEMPLATE_SRC, getScoreTier } from '../data/certificateData';
import { useUser } from '../context/UserContext';
import { triggerNativeBlobOrDataDownload } from '../lib/androidBridge';

interface CertificateModalProps {
  isOpen: boolean;
  isDark: boolean;
  onClose: () => void;
  recipientName?: string;
  traditionName: string;
  traditionKey?: string;
  correctCount: number;
  totalQuestions: number;
}

// Slot coordinates, measured on the cropped template (1226 x 1074).
const PARCHMENT = '#FAF7F2';
const CX = 613;
const BADGE = { x: 613, y: 753, r: 172 };

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });

const fitText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  style: string,
  family: string,
  startSize: number,
  maxWidth: number
) => {
  let size = startSize;
  ctx.font = `${style} ${size}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && size > 12) {
    size -= 1;
    ctx.font = `${style} ${size}px ${family}`;
  }
};

export const CertificateModal: React.FC<CertificateModalProps> = ({
  isOpen,
  isDark,
  onClose,
  recipientName,
  traditionName,
  traditionKey,
  correctCount,
  totalQuestions,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const copiedTimerRef = useRef<number | null>(null);
  const { recordCertificate } = useUser();

  const tier = getScoreTier(correctCount, totalQuestions);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen || !tier) return;
    let cancelled = false;
    setStatus('loading');
    setCopied(false);
    setCopyError(false);

    const render = async () => {
      try {
        const [template, badge] = await Promise.all([
          loadImage(CERTIFICATE_TEMPLATE_SRC),
          loadImage(tier.badgeSrc),
          document.fonts ? document.fonts.ready : Promise.resolve(),
        ]);
        if (cancelled) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = template.naturalWidth;
        canvas.height = template.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable');

        const serif = `'Rozha One', Georgia, 'Times New Roman', serif`;

        // 1. Base template
        ctx.drawImage(template, 0, 0, canvas.width, canvas.height);

        // 2. Paint over the template guide text and dashed guide marks
        ctx.fillStyle = PARCHMENT;
        ctx.fillRect(CX - 200, 322, 400, 46); // recipient guide text
        ctx.fillRect(CX - 200, 462, 400, 48); // tradition guide text
        ctx.fillRect(CX - 290, 522, 580, 46); // score guide text + dashed line
        ctx.fillRect(70, 954, 280, 22); // date guide text
        ctx.beginPath();
        ctx.arc(BADGE.x, BADGE.y, BADGE.r, 0, Math.PI * 2);
        ctx.fill(); // dashed badge circle and "+" guide

        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';

        // 3. Recipient name
        const name = (recipientName && recipientName.trim()) || 'Heritage Explorer';
        ctx.fillStyle = '#2C221E';
        fitText(ctx, name, 'bold', serif, 46, 720);
        ctx.fillText(name, CX, 378);

        // 4. Tradition name
        ctx.fillStyle = '#8B3A22';
        fitText(ctx, traditionName, 'italic bold', serif, 34, 760);
        ctx.fillText(traditionName, CX, 508);

        // 5. Score and evaluation
        const tierTitle = `${tier.sanskrit} (${tier.english})`;
        const scoreLine = `${correctCount} of ${totalQuestions} answered correctly  •  ${tierTitle}`;
        ctx.fillStyle = '#3E342F';
        fitText(ctx, scoreLine, 'normal', serif, 22, 700);
        ctx.fillText(scoreLine, CX, 552);

        // 6. Date (bottom-left)
        const dateStr = new Date().toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        });
        ctx.textAlign = 'left';
        ctx.fillStyle = '#4A3D36';
        fitText(ctx, dateStr, 'normal', serif, 15, 260);
        ctx.fillText(dateStr, 72, 970);

        // 7. Badge
        ctx.drawImage(
          badge,
          BADGE.x - BADGE.r,
          BADGE.y - BADGE.r,
          BADGE.r * 2,
          BADGE.r * 2
        );

        if (!cancelled) setStatus('ready');
      } catch (err) {
        console.error('[CertificateModal] Render failed:', err);
        if (!cancelled) setStatus('error');
      }
    };

    render();
    return () => {
      cancelled = true;
    };
  }, [isOpen, tier, recipientName, traditionName, correctCount, totalQuestions]);

  if (!isOpen || !tier) return null;

  const safeName = traditionName.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  const tKey = traditionKey || traditionName.toLowerCase().replace(/[^a-z]/g, '');

  const handleDownload = async () => {
    const canvas = canvasRef.current;
    if (!canvas || status !== 'ready') return;
    const dataUrl = canvas.toDataURL('image/png');
    const fileName = `KalaKatha_${safeName}_Certificate.png`;

    const handledNatively = await triggerNativeBlobOrDataDownload(dataUrl, fileName, 'image/png');
    if (!handledNatively) {
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    // Record certificate generation in UserContext & Firestore
    const tierTitle = `${tier.sanskrit} (${tier.english})`;
    recordCertificate(tKey, correctCount, tierTitle);
  };

  const handleCopy = () => {
    const canvas = canvasRef.current;
    if (!canvas || status !== 'ready') return;
    setCopyError(false);
    canvas.toBlob(async (blob) => {
      if (!blob) {
        setCopyError(true);
        return;
      }
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setCopied(true);
        if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
        copiedTimerRef.current = window.setTimeout(() => {
          setCopied(false);
          copiedTimerRef.current = null;
        }, 2500);

        // Record certificate generation in UserContext & Firestore
        const tierTitle = `${tier.sanskrit} (${tier.english})`;
        recordCertificate(tKey, correctCount, tierTitle);
      } catch {
        setCopyError(true);
      }
    }, 'image/png');
  };


  return (
    <div
      className="fixed inset-0 z-70 flex items-center justify-center p-3 sm:p-6 bg-ink/80"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-title"
    >
      <div
        className={`w-full max-w-3xl max-h-[92vh] overflow-y-auto p-5 sm:p-8 rounded-2xl ${
          isDark ? 'bg-night-card text-moon border border-night-line' : 'bg-paper-card text-ink'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="certificate-title" className="text-3xl md:text-4xl">
            Certificate of Knowledge &amp; Custodianship
          </h2>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label="Close"
            className={`${iconButton(isDark)} shrink-0 -mt-1 -mr-2`}
          >
            <CloseX size={24} monochrome />
          </button>
        </div>

        <div className="relative mt-5 max-w-[calc(60vh*1.14)] mx-auto">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={`Certificate for ${recipientName || 'Heritage Explorer'} in ${traditionName}: ${correctCount} of ${totalQuestions}`}
            className={`block w-full h-auto rounded-lg border ${isDark ? 'border-night-line' : 'border-line'} ${
              status === 'ready' ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ aspectRatio: '1226 / 1074' }}
          />
          {status !== 'ready' && (
            <p
              role="status"
              className="absolute inset-0 p-6 flex items-center justify-center text-center text-lg"
            >
              {status === 'loading'
                ? 'Preparing your certificate…'
                : 'The certificate could not be made. Please close this window and try again.'}
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownload}
            disabled={status !== 'ready'}
            className={primaryButton(isDark)}
          >
            Download Certificate (PNG)
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={status !== 'ready'}
            className={quietButton(isDark)}
          >
            Copy the picture
          </button>
          <span role="status" className="text-base font-semibold">
            {copied && 'Copied!'}
            {copyError && 'Copying does not work here. Please download it instead.'}
          </span>
        </div>
      </div>
    </div>
  );
};
