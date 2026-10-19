import React, { useId, useRef, useState } from 'react';
import { ArrowLeft, ImagePlus, Trash2, Plus, RefreshCw, MapPin, AlertCircle, Link as LinkIcon, Check } from 'lucide-react';
import { CustomSelect } from '../components/CustomSelect';
import { CommunityTribute, TributeSwatch } from '../types/communityTribute';
import {
  MAX_TRIBUTE_MOTIFS,
  TRIBUTE_TRADITION_LABELS,
  TRIBUTE_TRADITION_ORDER,
  TributeTraditionId,
} from '../data/mockTributes';
import { compressImage } from '../utils/imageCompressor';
import { saveCommunityTribute } from '../services/tributeService';
import { UserProfile } from '../types';
import { useSettings } from '../context/SettingsContext';

interface SubmitTributeViewProps {
  isDark: boolean;
  currentUser?: UserProfile | null;
  onCancel: () => void;
  onPublish: (tribute: CommunityTribute) => void;
}

interface DraftPin {
  key: number;
  title: string;
  x: number;
  y: number;
}

const HEX_PATTERN = /^#[0-9A-Fa-f]{6}$/;

const round1 = (n: number) => Math.round(n * 10) / 10;
const clampPct = (n: number) => Math.min(100, Math.max(0, n));

export const SubmitTributeView: React.FC<SubmitTributeViewProps> = ({
  isDark,
  currentUser,
  onCancel,
  onPublish,
}) => {
  const formId = useId();
  const { submissionsEnabled, autoApprove } = useSettings();
  const isSubmissionsPaused = !submissionsEnabled;

  // Active author identifier
  const authorId = currentUser?.explorerId || localStorage.getItem('kalakatha_explorer_id') || 'anonymous_explorer';

  // Section A: Metadata
  const [traditionLabel, setTraditionLabel] = useState<string>('');
  const [artistName, setArtistName] = useState<string>(() => currentUser?.name || '');
  const [title, setTitle] = useState<string>('');
  const [medium, setMedium] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [statement, setStatement] = useState<string>('');

  // Section B: Image & Dual Upload
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string>('');
  const [imageError, setImageError] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isCompressing, setIsCompressing] = useState<boolean>(false);
  const [imageUrlInput, setImageUrlInput] = useState<string>('');
  const [isVerifyingUrl, setIsVerifyingUrl] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Section C: Pins
  const [pins, setPins] = useState<DraftPin[]>([]);
  const pinKeyRef = useRef<number>(0);

  // Section D: Swatches
  const [swatches, setSwatches] = useState<TributeSwatch[]>([]);
  const [swatchHex, setSwatchHex] = useState<string>('#8B4513');
  const [swatchLabel, setSwatchLabel] = useState<string>('');
  const [swatchError, setSwatchError] = useState<string>('');

  // Section E: Validation & Publishing
  const [attempted, setAttempted] = useState<boolean>(false);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [publishError, setPublishError] = useState<string>('');

  const loadFile = async (file: File | undefined | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setImageError('Please choose an image file (JPG, PNG, WebP or similar).');
      return;
    }
    setIsCompressing(true);
    setImageError('');
    try {
      const compressedBase64 = await compressImage(file);
      setImageUrl(compressedBase64);
      setImageName(file.name);
      setPins([]);
    } catch (err) {
      console.error('Failed to compress image:', err);
      setImageError('Could not process this image file. Please try another file.');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleApplyImageUrl = () => {
    const rawUrl = imageUrlInput.trim();
    if (!rawUrl) {
      setImageError('Enter an image URL.');
      return;
    }
    if (!/^https?:\/\/.+/i.test(rawUrl)) {
      setImageError('Enter a valid image URL starting with http:// or https://');
      return;
    }

    setIsVerifyingUrl(true);
    setImageError('');

    const testImg = new Image();
    testImg.onload = () => {
      setIsVerifyingUrl(false);
      setImageUrl(rawUrl);
      setImageName('Remote Web Artwork');
      setPins([]);
      setImageUrlInput('');
    };
    testImg.onerror = () => {
      setIsVerifyingUrl(false);
      setImageError('Unable to load an image from this URL. Please verify the link or upload a file.');
    };
    testImg.src = rawUrl;
  };

  const handleRemoveImage = () => {
    setImageUrl(null);
    setImageName('');
    setPins([]);
    setImageUrlInput('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (pins.length >= MAX_TRIBUTE_MOTIFS) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = round1(clampPct(((e.clientX - rect.left) / rect.width) * 100));
    const y = round1(clampPct(((e.clientY - rect.top) / rect.height) * 100));
    pinKeyRef.current += 1;
    setPins((prev) => [...prev, { key: pinKeyRef.current, title: '', x, y }]);
  };

  const updatePinTitle = (key: number, value: string) =>
    setPins((prev) => prev.map((p) => (p.key === key ? { ...p, title: value } : p)));

  const removePin = (key: number) => setPins((prev) => prev.filter((p) => p.key !== key));

  const handleAddSwatch = () => {
    const hex = swatchHex.trim();
    const label = swatchLabel.trim();
    if (!HEX_PATTERN.test(hex)) {
      setSwatchError('Enter a 6-digit hex code, e.g. #8B4513.');
      return;
    }
    if (!label) {
      setSwatchError('Give this pigment a name.');
      return;
    }
    setSwatches((prev) => [...prev, { hex: hex.toUpperCase(), label }]);
    setSwatchLabel('');
    setSwatchError('');
  };

  const removeSwatch = (idx: number) => setSwatches((prev) => prev.filter((_, i) => i !== idx));

  const traditionId: TributeTraditionId | undefined = TRIBUTE_TRADITION_ORDER.find(
    (k) => TRIBUTE_TRADITION_LABELS[k] === traditionLabel
  );

  // Validation
  const errors = {
    tradition: !traditionId ? 'Choose a tradition.' : '',
    artistName: !artistName.trim() ? 'Enter the artist’s name.' : '',
    title: !title.trim() ? 'Enter a title for the work.' : '',
    medium: !medium.trim() ? 'Describe the medium used.' : '',
    description: !description.trim() ? 'Provide a description of what you have created.' : '',
    statement: !statement.trim() ? 'Write a short curatorial reflection.' : '',
    image: !imageUrl ? 'Upload an image of your artwork.' : '',
    pins: pins.some((p) => !p.title.trim()) ? 'Name every motif pin, or remove unnamed pins.' : '',
  };
  const errorList = Object.values(errors).filter(Boolean);

  const handlePublish = async () => {
    setAttempted(true);
    setPublishError('');
    if (isSubmissionsPaused || errorList.length > 0 || !traditionId || !imageUrl || isPublishing) return;

    const tributeInput: Omit<CommunityTribute, 'id' | 'createdAt'> = {
      traditionId,
      artistName: artistName.trim(),
      authorId,
      status: autoApprove ? 'approved' : 'pending',
      title: title.trim(),
      description: description.trim(),
      statement: statement.trim(),
      mediumUsed: medium.trim(),
      imageUrl,
      motifs: pins.map((p, i) => ({ id: i + 1, title: p.title.trim(), x: p.x, y: p.y })),
      swatches,
    };

    setIsPublishing(true);
    try {
      const createdAt = new Date().toISOString();
      const docId = await saveCommunityTribute(tributeInput);
      onPublish({
        ...tributeInput,
        id: docId,
        createdAt,
      });
    } catch (err) {
      console.error('Failed to publish tribute to Firestore:', err);
      setPublishError('Unable to publish your tribute right now. Please check your connection and try again.');
    } finally {
      setIsPublishing(false);
    }
  };

  // Dynamic counter styling helper: normal -> amber at >= 85% -> bold red at 100%
  const getCounterStyle = (count: number, max: number) => {
    const ratio = count / max;
    if (ratio >= 1.0) {
      return 'text-rose-600 dark:text-rose-400 font-bold';
    }
    if (ratio >= 0.85) {
      return 'text-amber-600 dark:text-amber-400 font-semibold';
    }
    return 'text-current/50';
  };

  // Shared styles
  const labelText = isDark ? 'text-[#E05A47]' : 'text-[#B33925]';
  const cardClass = `rounded-2xl border p-5 sm:p-8 space-y-5 shadow-sm ${
    isDark ? 'bg-[#181614] border-[#2C2621]' : 'bg-[#FAF6EE] border-[#E0D7C7]'
  }`;
  const inputBase = `w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition-colors focus:ring-2 ${
    isDark
      ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8] placeholder:text-[#EDE5D8]/40 focus:border-[#EBB146] focus:ring-[#EBB146]/20'
      : 'bg-[#FDFBF7] border-[#E0D7C7] text-[#181513] placeholder:text-[#181513]/40 focus:border-[#B33925] focus:ring-[#B33925]/15'
  }`;
  const invalidBorder = 'border-rose-500';
  const fieldLabel = 'block text-[11px] uppercase tracking-wider font-semibold opacity-80 mb-1.5';
  const fieldError = 'text-xs text-rose-500 mt-1';
  const primaryBtn = isDark
    ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#EBB146]/90 shadow-[#EBB146]/20'
    : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#B33925]/90 shadow-[#B33925]/20';
  const secondaryBtn = isDark
    ? 'border-[#EBB146]/50 text-[#EBB146] hover:bg-[#EBB146]/10'
    : 'border-[#B33925]/50 text-[#B33925] hover:bg-[#B33925]/10';
  const pinBadge = isDark
    ? 'bg-[#EBB146] text-[#0D0C0B] border-[#0D0C0B]'
    : 'bg-[#B33925] text-[#FAF6EE] border-[#FAF6EE]';

  const SectionHeading: React.FC<{ letter: string; title: string; hint?: string }> = ({
    letter,
    title: heading,
    hint,
  }) => (
    <div className="border-b pb-3 border-current/10">
      <span className={`text-xs uppercase tracking-widest font-bold block ${labelText}`}>
        Section {letter}
      </span>
      <h2 className="font-serif text-xl sm:text-2xl font-normal mt-0.5">{heading}</h2>
      {hint && <p className="text-xs text-current/65 mt-1">{hint}</p>}
    </div>
  );

  return (
    <div className="w-full py-8 md:py-12">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-12 space-y-8">
        {/* Back navigation */}
        <button
          onClick={onCancel}
          type="button"
          disabled={isPublishing}
          className={`inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold transition-colors group disabled:opacity-50 ${
            isDark ? 'text-[#EBB146] hover:text-[#FAF6EE]' : 'text-[#B33925] hover:text-[#181513]'
          }`}
        >
          <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
          <span>Back to Hall</span>
        </button>

        {/* Creator Studio Freeze Banner */}
        {isSubmissionsPaused && (
          <div
            role="alert"
            className={`w-full p-4 sm:p-5 rounded-2xl border flex items-start sm:items-center gap-3.5 shadow-sm transition-colors ${
              isDark
                ? 'bg-amber-950/30 border-amber-500/40 text-amber-200'
                : 'bg-amber-50 border-amber-300 text-amber-900'
            }`}
          >
            <AlertCircle size={20} className="text-amber-500 shrink-0 mt-0.5 sm:mt-0" />
            <div className="space-y-0.5 text-xs sm:text-sm">
              <span className="font-bold uppercase tracking-wider block font-mono text-[11px]">
                Submissions Temporarily Paused
              </span>
              <p className="opacity-90 leading-relaxed">
                Public tribute uploads are temporarily paused while our curatorial team completes archival review. You can browse and prepare drafts, but publishing is currently disabled.
              </p>
            </div>
          </div>
        )}

        {/* Header */}
        <header className="space-y-2">
          <span className={`text-xs uppercase tracking-widest font-bold block ${labelText}`}>
            Creator Studio
          </span>
          <h1
            className={`font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight ${
              isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
            }`}
          >
            Submit Your Tribute
          </h1>
          <p className="font-serif italic text-base sm:text-lg text-current/85 max-w-3xl leading-relaxed">
            Exhibit your work in the Hall of Living Lineage. Describe it, mark the motifs you painted,
            and record the pigments you used.
          </p>
        </header>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handlePublish();
          }}
          noValidate
          className="space-y-8"
        >
          {/* SECTION A: Metadata */}
          <section className={cardClass}>
            <SectionHeading letter="A" title="Artwork Details" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <span id={`${formId}-tradition`} className={fieldLabel}>
                  Tradition
                </span>
                <CustomSelect
                  value={traditionLabel}
                  onChange={setTraditionLabel}
                  options={TRIBUTE_TRADITION_ORDER.map((k) => TRIBUTE_TRADITION_LABELS[k])}
                  placeholder="Select a tradition"
                  isDark={isDark}
                  invalid={attempted && !!errors.tradition}
                  ariaLabelledBy={`${formId}-tradition`}
                />
                {attempted && errors.tradition && <p className={fieldError}>{errors.tradition}</p>}
              </div>
              <div>
                <label htmlFor={`${formId}-artist`} className={fieldLabel}>
                  Artist Name
                </label>
                <input
                  id={`${formId}-artist`}
                  type="text"
                  value={artistName}
                  onChange={(e) => setArtistName(e.target.value)}
                  maxLength={80}
                  className={`${inputBase} ${attempted && errors.artistName ? invalidBorder : ''}`}
                />
                {attempted && errors.artistName && <p className={fieldError}>{errors.artistName}</p>}
              </div>
              <div>
                <label htmlFor={`${formId}-title`} className={fieldLabel}>
                  Title
                </label>
                <input
                  id={`${formId}-title`}
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={120}
                  className={`${inputBase} ${attempted && errors.title ? invalidBorder : ''}`}
                />
                {attempted && errors.title && <p className={fieldError}>{errors.title}</p>}
              </div>
              <div>
                <label htmlFor={`${formId}-medium`} className={fieldLabel}>
                  Medium
                </label>
                <input
                  id={`${formId}-medium`}
                  type="text"
                  value={medium}
                  onChange={(e) => setMedium(e.target.value)}
                  maxLength={160}
                  placeholder="e.g. Rice paste on geru-washed paper"
                  className={`${inputBase} ${attempted && errors.medium ? invalidBorder : ''}`}
                />
                {attempted && errors.medium && <p className={fieldError}>{errors.medium}</p>}
              </div>

              {/* Description with dynamic character counter (600 limit) */}
              <div className="sm:col-span-2">
                <label htmlFor={`${formId}-description`} className={fieldLabel}>
                  Description
                </label>
                <textarea
                  id={`${formId}-description`}
                  value={description}
                  onChange={(e) => {
                    if (e.target.value.length <= 600) {
                      setDescription(e.target.value);
                    }
                  }}
                  rows={3}
                  maxLength={600}
                  placeholder="Describe what you have created (the scene, figures, composition, and motifs)."
                  className={`${inputBase} resize-y min-h-[84px] ${
                    attempted && errors.description ? invalidBorder : ''
                  }`}
                />
                <div className="flex items-start justify-between gap-2">
                  {attempted && errors.description ? (
                    <p className={fieldError}>{errors.description}</p>
                  ) : (
                    <span />
                  )}
                  <span className={`text-[11px] mt-1 transition-colors ${getCounterStyle(description.length, 600)}`}>
                    {description.length} / 600
                  </span>
                </div>
              </div>

              {/* Curatorial Reflection with dynamic character counter (1200 limit) */}
              <div className="sm:col-span-2">
                <label htmlFor={`${formId}-statement`} className={fieldLabel}>
                  Curatorial Reflection
                </label>
                <textarea
                  id={`${formId}-statement`}
                  value={statement}
                  onChange={(e) => {
                    if (e.target.value.length <= 1200) {
                      setStatement(e.target.value);
                    }
                  }}
                  rows={5}
                  maxLength={1200}
                  placeholder="What inspired this work, and how does it honour the tradition?"
                  className={`${inputBase} resize-y min-h-[120px] ${
                    attempted && errors.statement ? invalidBorder : ''
                  }`}
                />
                <div className="flex items-start justify-between gap-2">
                  {attempted && errors.statement ? (
                    <p className={fieldError}>{errors.statement}</p>
                  ) : (
                    <span />
                  )}
                  <span className={`text-[11px] mt-1 transition-colors ${getCounterStyle(statement.length, 1200)}`}>
                    {statement.length} / 1200
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION B: Image Upload (File drag/drop & Paste URL Dual Upload) */}
          <section className={cardClass}>
            <SectionHeading letter="B" title="Artwork Image" hint="Upload a photo from your device or paste a web image link." />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              id={`${formId}-file`}
              onChange={(e) => loadFile(e.target.files?.[0])}
            />

            {!imageUrl ? (
              <div className="space-y-4">
                <label
                  htmlFor={`${formId}-file`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    loadFile(e.dataTransfer.files?.[0]);
                  }}
                  className={`flex flex-col items-center justify-center gap-3 text-center rounded-xl border-2 border-dashed px-6 py-10 cursor-pointer transition-colors ${
                    isDragging
                      ? isDark
                        ? 'border-[#EBB146] bg-[#EBB146]/10'
                        : 'border-[#B33925] bg-[#B33925]/5'
                      : attempted && errors.image
                      ? 'border-rose-500'
                      : isDark
                      ? 'border-[#2C2621] hover:border-[#EBB146]/50'
                      : 'border-[#E0D7C7] hover:border-[#B33925]/40'
                  }`}
                >
                  <span
                    className={`w-14 h-14 rounded-full flex items-center justify-center border ${
                      isDark
                        ? 'bg-[#EBB146]/10 border-[#EBB146]/30 text-[#EBB146]'
                        : 'bg-[#B33925]/10 border-[#B33925]/25 text-[#B33925]'
                    }`}
                  >
                    {isCompressing ? <RefreshCw size={24} className="animate-spin" /> : <ImagePlus size={24} />}
                  </span>
                  <span className="font-serif text-lg">
                    {isCompressing ? 'Compressing artwork for gallery archive…' : 'Drag and drop your artwork here'}
                  </span>
                  <span className="text-xs text-current/65">or click to choose a file from your device</span>
                </label>

                {/* Dual Upload: Paste Image URL input */}
                <div className="pt-2 border-t border-current/10">
                  <div className="flex items-center gap-2 mb-2">
                    <LinkIcon size={14} className="opacity-60" />
                    <span className="text-[11px] uppercase tracking-wider font-semibold opacity-80">
                      Or paste an Image URL (for restricted devices)
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={imageUrlInput}
                      onChange={(e) => {
                        setImageUrlInput(e.target.value);
                        setImageError('');
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleApplyImageUrl();
                        }
                      }}
                      placeholder="https://example.com/artwork.jpg"
                      className={`${inputBase} flex-grow`}
                    />
                    <button
                      type="button"
                      onClick={handleApplyImageUrl}
                      disabled={isVerifyingUrl || !imageUrlInput.trim()}
                      className={`inline-flex items-center justify-center gap-1.5 px-4 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer shrink-0 disabled:opacity-50 ${secondaryBtn}`}
                    >
                      {isVerifyingUrl ? <RefreshCw size={13} className="animate-spin" /> : <Check size={13} />}
                      <span>{isVerifyingUrl ? 'Loading…' : 'Apply Link'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border ${
                  isDark ? 'bg-[#141210] border-[#2C2621]' : 'bg-[#F4EFE5] border-[#E2DACD]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img src={imageUrl} alt="" className="w-14 h-14 rounded-lg object-cover shrink-0" />
                  <span className="text-sm truncate font-medium">{imageName}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${secondaryBtn}`}
                  >
                    <RefreshCw size={13} />
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-500/50 text-rose-500 hover:bg-rose-500/10 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    <Trash2 size={13} />
                    Remove
                  </button>
                </div>
              </div>
            )}
            {imageError && <p className={fieldError}>{imageError}</p>}
            {attempted && errors.image && !imageError && <p className={fieldError}>{errors.image}</p>}
          </section>

          {/* SECTION C: Motif Pin Studio */}
          <section className={cardClass}>
            <SectionHeading
              letter="C"
              title="Motif Pin Studio"
              hint={`Click anywhere on your artwork to drop a numbered pin, then name the motif. Up to ${MAX_TRIBUTE_MOTIFS} pins.`}
            />
            {!imageUrl ? (
              <div className="flex flex-col items-center justify-center gap-2 py-10 text-center text-sm text-current/60">
                <MapPin size={22} />
                <span>Upload an image in Section B to start marking motifs.</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-6 items-start">
                <div
                  className={`rounded-xl p-2 sm:p-3 flex justify-center ${
                    isDark ? 'bg-[#141210]' : 'bg-[#F2ECE1]'
                  }`}
                >
                  <div
                    onClick={handleImageClick}
                    className={`relative inline-block max-w-full select-none ${
                      pins.length >= MAX_TRIBUTE_MOTIFS ? 'cursor-not-allowed' : 'cursor-crosshair'
                    }`}
                  >
                    <img
                      src={imageUrl}
                      alt={title || 'Uploaded artwork preview'}
                      draggable={false}
                      className="block w-auto max-w-full h-auto max-h-[60vh] rounded-lg"
                    />
                    {pins.map((p, i) => (
                      <span
                        key={p.key}
                        title={p.title || `Motif ${i + 1}`}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 shadow-lg pointer-events-none ${pinBadge}`}
                        style={{ left: `${p.x}%`, top: `${p.y}%` }}
                      >
                        {i + 1}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-wider font-semibold">
                    <span className="opacity-80">Dropped Pins</span>
                    <span className="opacity-60">
                      {pins.length} / {MAX_TRIBUTE_MOTIFS}
                    </span>
                  </div>
                  {pins.length === 0 ? (
                    <p className="text-sm text-current/60">No pins yet. Click on the artwork to add one.</p>
                  ) : (
                    <ul className="space-y-2">
                      {pins.map((p, i) => (
                        <li key={p.key} className="flex items-center gap-2">
                          <span
                            className={`w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-xs font-bold border-2 ${pinBadge}`}
                          >
                            {i + 1}
                          </span>
                          <input
                            type="text"
                            value={p.title}
                            onChange={(e) => updatePinTitle(p.key, e.target.value)}
                            maxLength={60}
                            placeholder="Name this motif"
                            aria-label={`Name for motif ${i + 1}`}
                            className={`${inputBase} py-2 ${
                              attempted && !p.title.trim() ? invalidBorder : ''
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => removePin(p.key)}
                            aria-label={`Remove motif ${i + 1}`}
                            className="w-9 h-9 shrink-0 rounded-lg border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Trash2 size={15} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {pins.length >= MAX_TRIBUTE_MOTIFS && (
                    <p className="text-xs text-current/65">
                      You have reached the {MAX_TRIBUTE_MOTIFS}-pin limit. Remove a pin to add another.
                    </p>
                  )}
                  {attempted && errors.pins && <p className={fieldError}>{errors.pins}</p>}
                </div>
              </div>
            )}
          </section>

          {/* SECTION D: Pigment Swatch Builder */}
          <section className={cardClass}>
            <SectionHeading
              letter="D"
              title="Pigment Swatch Builder"
              hint="Record the mineral and botanical colours in your work."
            />
            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex items-end gap-2">
                <div>
                  <label htmlFor={`${formId}-hex-picker`} className={fieldLabel}>
                    Colour
                  </label>
                  <input
                    id={`${formId}-hex-picker`}
                    type="color"
                    value={HEX_PATTERN.test(swatchHex) ? swatchHex : '#000000'}
                    onChange={(e) => setSwatchHex(e.target.value.toUpperCase())}
                    className={`h-[42px] w-12 rounded-lg border cursor-pointer p-1 ${
                      isDark ? 'bg-[#141210] border-[#2C2621]' : 'bg-[#FDFBF7] border-[#E0D7C7]'
                    }`}
                  />
                </div>
                <div className="w-32">
                  <label htmlFor={`${formId}-hex`} className={fieldLabel}>
                    Hex Code
                  </label>
                  <input
                    id={`${formId}-hex`}
                    type="text"
                    value={swatchHex}
                    onChange={(e) => {
                      const v = e.target.value.trim();
                      setSwatchHex(v.startsWith('#') ? v : `#${v}`);
                    }}
                    maxLength={7}
                    className={`${inputBase} font-mono uppercase`}
                  />
                </div>
              </div>
              <div className="flex-grow">
                <label htmlFor={`${formId}-pigment`} className={fieldLabel}>
                  Pigment Name
                </label>
                <input
                  id={`${formId}-pigment`}
                  type="text"
                  value={swatchLabel}
                  onChange={(e) => setSwatchLabel(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSwatch();
                    }
                  }}
                  maxLength={40}
                  placeholder="e.g. Geru Clay"
                  className={inputBase}
                />
              </div>
              <button
                type="button"
                onClick={handleAddSwatch}
                className={`inline-flex items-center justify-center gap-1.5 px-4 h-[42px] rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${secondaryBtn}`}
              >
                <Plus size={14} />
                Add Swatch
              </button>
            </div>
            {swatchError && <p className={fieldError}>{swatchError}</p>}

            {swatches.length === 0 ? (
              <p className="text-sm text-current/60">No swatches added yet.</p>
            ) : (
              <ul className="flex flex-wrap gap-2.5">
                {swatches.map((s, i) => (
                  <li
                    key={`${s.hex}-${i}`}
                    className={`flex items-center gap-2 pl-2 pr-1 py-1 rounded-full border text-xs ${
                      isDark ? 'bg-[#141210] border-[#2C2621]' : 'bg-[#F4EFE5] border-[#E2DACD]'
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-full border border-black/20 shadow-sm shrink-0"
                      style={{ backgroundColor: s.hex }}
                    />
                    <span className="font-medium">{s.label}</span>
                    <span className="font-mono text-[10px] opacity-65">{s.hex}</span>
                    <button
                      type="button"
                      onClick={() => removeSwatch(i)}
                      aria-label={`Remove swatch ${s.label}`}
                      className="w-6 h-6 rounded-full flex items-center justify-center text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 size={12} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* SECTION E: Actions */}
          <section className="space-y-4">
            {attempted && errorList.length > 0 && (
              <div
                role="alert"
                className="p-4 rounded-xl border border-rose-500/40 bg-rose-500/10 text-sm flex items-start gap-2.5"
              >
                <AlertCircle size={18} className="text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-rose-500">Please complete the following before publishing:</p>
                  <ul className="list-disc pl-5 mt-1 space-y-0.5">
                    {errorList.map((err) => (
                      <li key={err}>{err}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
            {publishError && (
              <div
                role="alert"
                className="p-4 rounded-xl border border-rose-500/40 bg-rose-500/10 text-sm flex items-start gap-2.5 text-rose-500"
              >
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <span>{publishError}</span>
              </div>
            )}
            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3">
              <button
                type="button"
                onClick={onCancel}
                disabled={isPublishing}
                className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 ${secondaryBtn}`}
              >
                <ArrowLeft size={14} />
                Cancel / Back to Hall
              </button>
              <button
                type="submit"
                disabled={isPublishing || isCompressing || isVerifyingUrl || isSubmissionsPaused}
                className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-md ${
                  isSubmissionsPaused
                    ? 'opacity-40 cursor-not-allowed bg-current/20'
                    : `cursor-pointer disabled:opacity-60 ${primaryBtn}`
                }`}
              >
                {isPublishing && <RefreshCw size={14} className="animate-spin" />}
                <span>
                  {isSubmissionsPaused
                    ? 'Submissions Locked'
                    : isPublishing
                    ? 'Publishing Tribute…'
                    : 'Publish Tribute to Gallery'}
                </span>
              </button>
            </div>
          </section>
        </form>
      </div>
    </div>
  );
};
