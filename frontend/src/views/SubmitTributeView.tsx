import React, { useEffect, useId, useRef, useState } from 'react';
import { CloseX, Plus, Trash } from '../components/ArchivalIcons';
import { AnonymousChoice } from '../components/AnonymousChoice';
import { CustomSelect } from '../components/CustomSelect';
import { AiSuggestion, FieldError, FieldLabel, Notice, errorText } from '../components/FormParts';
import { PageHeader } from '../components/PageHeader';
import { card, choice, field, iconButton, primaryButton, quietButton } from '../lib/ui';
import { ANONYMOUS_NAME } from '../services/privatePostService';
import { CommunityTribute, TributeSwatch } from '../types/communityTribute';
import {
  MAX_TRIBUTE_MOTIFS,
  TRIBUTE_TRADITION_LABELS,
  TRIBUTE_TRADITION_ORDER,
  TributeTraditionId,
} from '../data/mockTributes';
import { compressImage } from '../utils/imageCompressor';
import {
  ALLOWED_RASTER_IMAGE_MIMES,
  MAX_RAW_IMAGE_UPLOAD_BYTES,
  isSafeExternalImageUrl,
  sanitizeImageSrc,
} from '../utils/urlSafety';
import { saveCommunityTribute, updateCommunityTribute, saveLineageDraft } from '../services/tributeService';
import { UserProfile } from '../types';
import { auth } from '../lib/firebase';
import { useSettings } from '../context/SettingsContext';
import {
  refineTextWithAI,
  verifyTributeSubmission,
  compressImageForVerification,
} from '../services/curatorialAiService';

interface SubmitTributeViewProps {
  isDark: boolean;
  currentUser?: UserProfile | null;
  initialDraft?: CommunityTribute | null;
  onCancel: () => void;
  onPublish: (tribute: CommunityTribute) => void;
  onSaveDraft?: (draft: CommunityTribute) => void;
}

interface DraftPin {
  key: number;
  title: string;
  x: number;
  y: number;
}

type VerifyModalState = 'idle' | 'evaluating' | 'spam_blocked' | 'tradition_mismatch' | 'pending_submitted';

const HEX_PATTERN = /^#[0-9A-Fa-f]{6}$/;

const round1 = (n: number) => Math.round(n * 10) / 10;
const clampPct = (n: number) => Math.min(100, Math.max(0, n));

const TRADITION_SIGNATURES: Record<TributeTraditionId, string[]> = {
  warli: [
    'warli',
    'tarpa',
    'palghat',
    'chauk',
    'geru',
    'rice paste',
    'sahyadri',
    'dahanu',
    'concentric spiral',
    'triangular',
  ],
  kalamkari: [
    'kalamkari',
    'srikalahasti',
    'machilipatnam',
    'kalam',
    'kasimi',
    'myrobalan',
    'chay root',
    'madder',
    'indigo',
    'kalpavriksha',
    'pushkarini',
  ],
  phad: [
    'phad',
    'pabuji',
    'devnarayan',
    'bhopa',
    'bhopi',
    'shahpura',
    'bhilwara',
    'ravel',
    'heroic scroll',
    'kavad',
  ],
  gond: [
    'gond',
    'pardhan',
    'bana',
    'digna',
    'patangarh',
    'mahua',
    'bara deo',
    'jangarh',
    'dot-and-dash',
    'signature pattern',
  ],
  madhubani: [
    'madhubani',
    'mithila',
    'kohbar',
    'aripan',
    'kachni',
    'bharni',
    'godna',
    'tantrik',
    'jitwarpur',
    'bamboo nib',
  ],
};

const SPAM_PATTERNS = [
  /\b(spam|inappropriate|nsfw|xxx|scam|casino|crypto|viagra|buy now|click here|free money)\b/i,
  /(.)\1{5,}/,
  /\b(asdf|qwerty|test1234|lorem ipsum)\b/i,
];

interface WritingFieldProps {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  max: number;
  rows: number;
  isDark: boolean;
  isAiDisabled: boolean;
  isRefining: boolean;
  error: string | false;
  aiError: string;
  original: string;
  suggestion: string | null;
  onChange: (value: string) => void;
  onPaste: (e: React.ClipboardEvent<HTMLTextAreaElement>) => void;
  onRefine: () => void;
  onSuggestionDone: () => void;
}

/** A long text field with a counter and optional help from the AI. */
const WritingField: React.FC<WritingFieldProps> = ({
  id,
  label,
  placeholder,
  value,
  max,
  rows,
  isDark,
  isAiDisabled,
  isRefining,
  error,
  aiError,
  original,
  suggestion,
  onChange,
  onPaste,
  onRefine,
  onSuggestionDone,
}) => (
  <div>
    <FieldLabel htmlFor={id}>{label}</FieldLabel>
    <textarea
      id={id}
      value={value}
      onChange={(e) => {
        if (e.target.value.length <= max) onChange(e.target.value);
      }}
      onPaste={onPaste}
      rows={rows}
      maxLength={max}
      placeholder={placeholder}
      className={`${field(isDark)} resize-y ${
        error ? (isDark ? 'border-coral!' : 'border-madder!') : ''
      }`}
    />
    <div className="flex flex-wrap items-center justify-between gap-x-6">
      <button
        type="button"
        onClick={onRefine}
        disabled={isRefining || isAiDisabled}
        className="min-h-11 font-semibold underline underline-offset-4 cursor-pointer disabled:opacity-60"
      >
        {isRefining ? 'Refining...' : 'Refine with KalāKathā AI'}
      </button>
      <span className={value.length >= max * 0.85 ? 'font-bold' : ''}>
        {value.length} / {max}
      </span>
    </div>
    <FieldError isDark={isDark} message={error} />
    {aiError && (
      <p role="alert" className={errorText(isDark)}>
        {aiError}
      </p>
    )}
    {suggestion !== null && (
      <AiSuggestion
        isDark={isDark}
        original={original}
        suggestion={suggestion}
        onKeep={onSuggestionDone}
        onUse={() => {
          onChange(suggestion.slice(0, max));
          onSuggestionDone();
        }}
      />
    )}
  </div>
);

export const SubmitTributeView: React.FC<SubmitTributeViewProps> = ({
  isDark,
  currentUser,
  initialDraft,
  onCancel,
  onPublish,
  onSaveDraft,
}) => {
  const formId = useId();
  const { submissionsEnabled, autoApprove, requireTributeApproval, requireGuestApproval } = useSettings();
  const isGuest = !currentUser || Boolean(currentUser.isGuest);
  const needsApproval = requireTributeApproval || (isGuest && requireGuestApproval);
  const [isAnonymous, setIsAnonymous] = useState<boolean>(() =>
    initialDraft ? initialDraft.artistName === ANONYMOUS_NAME : isGuest
  );
  const [pendingSuccessTribute, setPendingSuccessTribute] = useState<CommunityTribute | null>(null);
  const isSubmissionsPaused = !submissionsEnabled;

  // Active author identifier
  const authorId = auth.currentUser?.uid || currentUser?.uid || currentUser?.explorerId || 'guest_explorer';

  // Track if we are editing an existing draft
  const [activeDraftId, setActiveDraftId] = useState<string | null>(() => initialDraft?.id || null);
  const [isSavingDraft, setIsSavingDraft] = useState<boolean>(false);
  const [draftSavedNotice, setDraftSavedNotice] = useState<string>('');

  // Section A: Metadata
  const [traditionLabel, setTraditionLabel] = useState<string>(() =>
    initialDraft?.traditionId ? TRIBUTE_TRADITION_LABELS[initialDraft.traditionId] || '' : ''
  );
  const [artistName, setArtistName] = useState<string>(
    () =>
      (initialDraft?.artistName === ANONYMOUS_NAME ? '' : initialDraft?.artistName) ||
      (currentUser?.isGuest ? '' : currentUser?.name || '')
  );
  const [title, setTitle] = useState<string>(() => initialDraft?.title || '');
  const [medium, setMedium] = useState<string>(() => initialDraft?.mediumUsed || '');
  const [description, setDescription] = useState<string>(() => initialDraft?.description || '');
  const [statement, setStatement] = useState<string>(() => initialDraft?.statement || '');

  // AI Refinement States (Description & Curatorial Reflection)
  const [isRefiningDescription, setIsRefiningDescription] = useState<boolean>(false);
  const [originalDescriptionDraft, setOriginalDescriptionDraft] = useState<string>('');
  const [refinedDescriptionDraft, setRefinedDescriptionDraft] = useState<string | null>(null);

  const [isRefiningStatement, setIsRefiningStatement] = useState<boolean>(false);
  const [originalStatementDraft, setOriginalStatementDraft] = useState<string>('');
  const [refinedStatementDraft, setRefinedStatementDraft] = useState<string | null>(null);

  const [refineDescriptionError, setRefineDescriptionError] = useState<string>('');
  const [refineStatementError, setRefineStatementError] = useState<string>('');

  // Section B: Image & Dual Upload
  const [imageUrl, setImageUrl] = useState<string | null>(() => {
    const safeInitial = sanitizeImageSrc(initialDraft?.imageUrl);
    return safeInitial || null;
  });
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [imageName, setImageName] = useState<string>(() =>
    initialDraft?.imageUrl ? 'Saved Draft Artwork' : ''
  );
  const [imageError, setImageError] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isCompressing, setIsCompressing] = useState<boolean>(false);
  const [imageUrlInput, setImageUrlInput] = useState<string>('');
  const [isVerifyingUrl, setIsVerifyingUrl] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Section C: Pins
  const [pins, setPins] = useState<DraftPin[]>(() =>
    initialDraft?.motifs
      ? initialDraft.motifs.map((m, idx) => ({
          key: idx + 1,
          title: m.title,
          x: m.x,
          y: m.y,
        }))
      : []
  );
  const pinKeyRef = useRef<number>(initialDraft?.motifs?.length || 0);

  // Section D: Swatches
  const [swatches, setSwatches] = useState<TributeSwatch[]>(() => initialDraft?.swatches || []);
  const [swatchHex, setSwatchHex] = useState<string>('#8B4513');
  const [swatchLabel, setSwatchLabel] = useState<string>('');
  const [swatchError, setSwatchError] = useState<string>('');

  // Section E: Validation, Pre-Submission Verification Modal & Publishing
  const [attempted, setAttempted] = useState<boolean>(false);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [publishError, setPublishError] = useState<string>('');
  const [verifyModalState, setVerifyModalState] = useState<VerifyModalState>('idle');
  const [spamAlertMessage, setSpamAlertMessage] = useState<string>('');
  const [detectedTraditionId, setDetectedTraditionId] = useState<TributeTraditionId | null>(null);

  // Dual upload mode & storage safety states
  const [uploadMode, setUploadMode] = useState<'file' | 'url'>('file');
  const [pasteNotice, setPasteNotice] = useState<string>('');
  const [storageWarningBanner, setStorageWarningBanner] = useState<string>('');
  const pasteToastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (pasteToastTimerRef.current !== null) {
        window.clearTimeout(pasteToastTimerRef.current);
      }
    };
  }, []);

  const triggerPasteNotice = () => {
    setPasteNotice('Character limit reached; excess text trimmed.');
    if (pasteToastTimerRef.current) {
      window.clearTimeout(pasteToastTimerRef.current);
    }
    pasteToastTimerRef.current = window.setTimeout(() => {
      setPasteNotice('');
      pasteToastTimerRef.current = null;
    }, 3500);
  };

  const handleSafePaste = (
    e: React.ClipboardEvent<HTMLInputElement | HTMLTextAreaElement>,
    currentVal: string,
    setter: (val: string) => void,
    max: number
  ) => {
    const pasteText = e.clipboardData.getData('text');
    if (currentVal.length + pasteText.length > max) {
      e.preventDefault();
      const allowed = max - currentVal.length;
      if (allowed > 0) {
        setter(currentVal + pasteText.slice(0, allowed));
      }
      triggerPasteNotice();
    }
  };

  const loadFile = async (file: File | undefined | null) => {
    if (!file) return;
    const normalizedType = (file.type || '').toLowerCase();
    if (!ALLOWED_RASTER_IMAGE_MIMES.has(normalizedType)) {
      setImageError('Please choose a raster image file (JPG, PNG, WebP, or GIF). SVG and non-image files are not permitted.');
      return;
    }
    if (file.size > MAX_RAW_IMAGE_UPLOAD_BYTES) {
      setImageError('Image file exceeds the 15 MB upload limit. Please select a smaller image.');
      return;
    }
    setOriginalFile(file);
    setIsCompressing(true);
    setImageError('');
    try {
      const compressedBase64 = await compressImage(file, 1600, 0.8);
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

  const handleApplyImageUrl = async () => {
    const rawUrl = imageUrlInput.trim();
    if (!rawUrl) {
      setImageError('Enter an image URL.');
      return;
    }
    if (!isSafeExternalImageUrl(rawUrl)) {
      setImageError('Enter a valid public https:// image URL.');
      return;
    }

    setIsVerifyingUrl(true);
    setImageError('');

    try {
      // 1. Preload via new Image() to confirm it is a valid, accessible image asset
      await new Promise<void>((resolve, reject) => {
        const testImg = new Image();
        testImg.crossOrigin = 'anonymous';
        testImg.onload = () => resolve();
        testImg.onerror = () =>
          reject(new Error('Unable to access this image link. Please verify the URL or upload a local file.'));
        testImg.src = rawUrl;
      });

      // 2. Draw onto an off-screen canvas to convert into Base64 (max 1600px, JPEG 0.8)
      const compressedBase64 = await compressImage(rawUrl, 1600, 0.8);
      setImageUrl(compressedBase64);
      setOriginalFile(null);
      setImageName('Web Artwork Link');
      setPins([]);
      setImageUrlInput('');
    } catch (err: unknown) {
      console.warn('Failed to process image URL:', err);
      setImageError(
        err instanceof Error
          ? err.message
          : 'Unable to load or process image from this URL. Please verify the link or upload a file.'
      );
    } finally {
      setIsVerifyingUrl(false);
    }
  };

  const handleRemoveImage = () => {
    setImageUrl(null);
    setOriginalFile(null);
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

  // Curatorial AI Refinement Handlers
  const handleRefineDescription = async () => {
    if (isRefiningDescription || isSubmissionsPaused) return;
    const raw = description.trim();
    if (!raw) {
      setRefineDescriptionError('Please enter some text in the description before refining.');
      return;
    }
    setRefineDescriptionError('');
    setOriginalDescriptionDraft(raw);
    setIsRefiningDescription(true);

    try {
      const refined = await refineTextWithAI(raw, 'description');
      setRefinedDescriptionDraft(refined.slice(0, 600));
    } catch (err: unknown) {
      console.warn('Description refinement error:', err);
      setRefinedDescriptionDraft(null);
      setRefineDescriptionError(
        err instanceof Error ? err.message : 'Refinement service is currently unavailable. Please try again.'
      );
    } finally {
      setIsRefiningDescription(false);
    }
  };

  const handleRefineStatement = async () => {
    if (isRefiningStatement || isSubmissionsPaused) return;
    const raw = statement.trim();
    if (!raw) {
      setRefineStatementError('Please enter some text in your curatorial reflection before refining.');
      return;
    }
    setRefineStatementError('');
    setOriginalStatementDraft(raw);
    setIsRefiningStatement(true);

    try {
      const refined = await refineTextWithAI(raw, 'reflection');
      setRefinedStatementDraft(refined.slice(0, 1200));
    } catch (err: unknown) {
      console.warn('Statement refinement error:', err);
      setRefinedStatementDraft(null);
      setRefineStatementError(
        err instanceof Error ? err.message : 'Refinement service is currently unavailable. Please try again.'
      );
    } finally {
      setIsRefiningStatement(false);
    }
  };

  // Validation
  const errors = {
    tradition: !traditionId ? 'Choose a tradition.' : '',
    artistName: !isAnonymous && !artistName.trim() && !currentUser?.isGuest ? 'Enter the artist’s name.' : '',
    title: !title.trim() ? 'Enter a title for the work.' : '',
    medium: !medium.trim() ? 'Describe the medium used.' : '',
    description: !description.trim() ? 'Provide a description of what you have created.' : '',
    statement: !statement.trim() ? 'Write a short curatorial reflection.' : '',
    image: !imageUrl ? 'Upload an image of your artwork.' : '',
    pins: pins.some((p) => !p.title.trim()) ? 'Name every motif pin, or remove unnamed pins.' : '',
  };
  const errorList = Object.values(errors).filter(Boolean);

  const handleSaveDraft = async () => {
    if (isSavingDraft || isPublishing || isSubmissionsPaused) return;
    setPublishError('');
    setDraftSavedNotice('');
    setIsSavingDraft(true);

    const draftTraditionId: TributeTraditionId = traditionId || 'warli';
    const draftPayload: Omit<CommunityTribute, 'id' | 'createdAt'> = {
      traditionId: draftTraditionId,
      artistName: isAnonymous ? ANONYMOUS_NAME : artistName.trim() || currentUser?.name || 'Explorer',
      authorId,
      status: 'draft',
      title: title.trim() || 'Untitled Draft',
      description: description.trim(),
      statement: statement.trim(),
      mediumUsed: medium.trim(),
      imageUrl: imageUrl || '',
      motifs: pins.map((p, i) => ({ id: i + 1, title: p.title.trim() || `Motif ${i + 1}`, x: p.x, y: p.y })),
      swatches,
    };

    try {
      const createdAt = initialDraft?.createdAt || new Date().toISOString();
      const savedId = await saveLineageDraft({
        ...draftPayload,
        id: activeDraftId || undefined,
        userId: authorId,
        authorId,
        createdAt,
      });
      setActiveDraftId(savedId);

      const savedTribute: CommunityTribute = {
        ...draftPayload,
        id: savedId,
        createdAt,
      };
      onSaveDraft?.(savedTribute);
      setDraftSavedNotice('Draft saved to your archive. You can resume it anytime from Hall of Living Lineage → My Submissions.');
    } catch (err: unknown) {
      console.warn('Could not save draft:', err);
      const isQuotaExceeded =
        err instanceof DOMException &&
        (err.name === 'QuotaExceededError' || err.code === 22 || err.code === 1014);

      if (isQuotaExceeded) {
        setStorageWarningBanner(
          'Storage quota reached. Artwork was compressed to preserve space, but local draft storage is limited. Consider submitting your tribute directly.'
        );
      } else {
        setPublishError('Could not save your draft. Your work is still on this page. Please check your connection and try again.');
      }
    } finally {
      setIsSavingDraft(false);
    }
  };

  const executePublish = async (finalTraditionId: TributeTraditionId) => {
    if (isSubmissionsPaused || !imageUrl || isPublishing) return;

    const targetStatus = needsApproval ? 'pending' : 'published';
    const keepsOwnerPrivate = isGuest || isAnonymous;
    const tributeInput: Omit<CommunityTribute, 'id' | 'createdAt'> = {
      traditionId: finalTraditionId,
      artistName: isAnonymous ? ANONYMOUS_NAME : artistName.trim() || currentUser?.name || 'Guest Explorer',
      authorId,
      explorerId: authorId,
      userId: authorId,
      status: targetStatus,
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
      let docId = activeDraftId;
      if (keepsOwnerPrivate) {
        docId = await saveCommunityTribute(
          { ...tributeInput, id: activeDraftId || undefined },
          { anonymous: isAnonymous }
        );
      } else if (docId && !docId.startsWith('draft-')) {
        await updateCommunityTribute(docId, tributeInput);
      } else {
        docId = await saveCommunityTribute(tributeInput);
      }

      const publishedRecord: CommunityTribute = {
        ...tributeInput,
        ...(keepsOwnerPrivate
          ? { authorId: undefined, explorerId: undefined, userId: undefined, privateOwner: true, isMine: true }
          : {}),
        id: docId,
        createdAt,
      };

      if (needsApproval) {
        setPendingSuccessTribute(publishedRecord);
        setVerifyModalState('pending_submitted');
      } else {
        setVerifyModalState('idle');
        onPublish(publishedRecord);
      }
    } catch (err) {
      console.error('Failed to publish tribute to Firestore:', err);
      setVerifyModalState('idle');
      setPublishError('Unable to publish your tribute right now. Please check your connection and try again.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handlePublish = async () => {
    setAttempted(true);
    setPublishError('');
    if (isSubmissionsPaused || errorList.length > 0 || !traditionId || !imageUrl || isPublishing) return;

    // Open Pre-Submission Verification Modal in State 1 (Evaluating)
    setVerifyModalState('evaluating');
    setSpamAlertMessage('');
    setDetectedTraditionId(null);

    try {
      // Downscale image silently for AI verification to minimize latency, preserving original for archive upload
      let verificationImagePayload: string | File = imageUrl;
      try {
        const compressedVerificationBase64 = await compressImageForVerification(
          originalFile || imageUrl,
          1024,
          0.7
        );
        verificationImagePayload = compressedVerificationBase64;
      } catch (compressionErr) {
        console.warn('Silent compression for AI verification failed, falling back to existing image:', compressionErr);
      }

      const verification = await verifyTributeSubmission({
        imageFile: verificationImagePayload,
        title: title.trim(),
        tradition: traditionLabel || traditionId,
        description: description.trim(),
        reflection: statement.trim(),
      });

      // State 2: Blocking Gatekeeping - Inappropriate content OR Non-Folk-Art (memes, tests, worksheets, selfies)
      if (!verification.isAppropriate || verification.detectedTradition === 'NOT_FOLK_ART') {
        setSpamAlertMessage(
          verification.flagReason ||
            'This upload does not meet canonical folk art standards (detected non-artwork, worksheet, meme, or ineligible media). Submission is locked.'
        );
        setVerifyModalState('spam_blocked');
        return;
      }

      // State 3: Tradition Mismatch Warning (Non-Blocking Advisory)
      if (!verification.traditionMatchesSelected) {
        const detectedKey = verification.detectedTradition.toLowerCase() as TributeTraditionId;
        if (TRIBUTE_TRADITION_ORDER.includes(detectedKey) && detectedKey !== traditionId) {
          setDetectedTraditionId(detectedKey);
          setVerifyModalState('tradition_mismatch');
          return;
        }
      }

      // State 4: Clean Pass -> proceed with normal submission
      await executePublish(traditionId);
    } catch (err: unknown) {
      console.error('Error during pre-submission curatorial verification:', err);
      setVerifyModalState('idle');
      setPublishError(
        err instanceof Error
          ? err.message
          : 'Curatorial verification encountered a network error. Please check your connection and try again.'
      );
    }
  };

  const panel = `rounded-xl ${isDark ? 'bg-night-well' : 'bg-mist'}`;
  const input = field(isDark);
  const invalidBorder = isDark ? 'border-coral!' : 'border-madder!';
  const linkButton =
    'min-h-11 font-semibold underline underline-offset-4 cursor-pointer disabled:opacity-60';
  const pin = `absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-base font-bold border-2 pointer-events-none ${
    isDark ? 'bg-marigold text-night border-night' : 'bg-madder text-paper border-paper'
  }`;
  const isBusy = isPublishing || isSavingDraft;
  const heading = 'text-2xl sm:text-3xl';
  const section = `${card(isDark)} p-5 sm:p-8`;

  const closeDialog = (
    <button
      type="button"
      onClick={() => setVerifyModalState('idle')}
      aria-label="Close modal"
      className={`${iconButton(isDark)} shrink-0 -mt-1 -mr-2`}
    >
      <CloseX size={22} monochrome />
    </button>
  );

  return (
    <div className="w-full">
      <PageHeader
        isDark={isDark}
        title="Submit Your Tribute"
        intro="Exhibit your work in the Hall of Living Lineage. Describe it, mark the motifs you painted, and record the pigments you used."
        onBack={onCancel}
        backLabel="Back to Lineage Hall"
        narrow
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handlePublish();
        }}
        noValidate
        className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-16 md:pb-20 space-y-6"
      >
        {(isSubmissionsPaused || storageWarningBanner) && (
          <div className="space-y-4">
            {isSubmissionsPaused && (
              <Notice isDark={isDark}>
                <p className="font-bold">Submissions Temporarily Paused</p>
                <p>
                  Public tribute uploads are temporarily paused while our curatorial team completes archival review. You can browse and prepare drafts, but publishing is currently disabled.
                </p>
              </Notice>
            )}
            {storageWarningBanner && (
              <Notice isDark={isDark} onDismiss={() => setStorageWarningBanner('')}>
                <p className="font-bold">Storage Safety Notice</p>
                <p>{storageWarningBanner}</p>
              </Notice>
            )}
          </div>
        )}

        <section aria-labelledby={`${formId}-details`} className={`${section} space-y-6`}>
          <h2 id={`${formId}-details`} className={heading}>
            Artwork Details
          </h2>
          <AnonymousChoice
            id={`${formId}-anonymous`}
            checked={isAnonymous}
            onChange={setIsAnonymous}
            isDark={isDark}
          />
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-6">
            <div>
              <FieldLabel htmlFor={`${formId}-tradition`}>Tradition</FieldLabel>
              <CustomSelect
                id={`${formId}-tradition`}
                value={traditionLabel}
                onChange={setTraditionLabel}
                options={TRIBUTE_TRADITION_ORDER.map((k) => TRIBUTE_TRADITION_LABELS[k])}
                placeholder="Select a tradition"
                isDark={isDark}
                invalid={attempted && !!errors.tradition}
              />
              <FieldError isDark={isDark} message={attempted && errors.tradition} />
            </div>
            {!isAnonymous && (
              <div>
                <FieldLabel htmlFor={`${formId}-artist`}>Artist Name</FieldLabel>
                <input
                  id={`${formId}-artist`}
                  type="text"
                  value={artistName}
                  onChange={(e) => setArtistName(e.target.value)}
                  maxLength={80}
                  className={`${input} ${attempted && errors.artistName ? invalidBorder : ''}`}
                />
                <FieldError isDark={isDark} message={attempted && errors.artistName} />
              </div>
            )}
            <div>
              <div className="flex items-baseline justify-between gap-4">
                <FieldLabel htmlFor={`${formId}-title`}>Title</FieldLabel>
                <span className={title.length >= 102 ? 'font-bold' : ''}>{title.length} / 120</span>
              </div>
              <input
                id={`${formId}-title`}
                type="text"
                value={title}
                onChange={(e) => {
                  if (e.target.value.length <= 120) setTitle(e.target.value);
                }}
                onPaste={(e) => handleSafePaste(e, title, setTitle, 120)}
                maxLength={120}
                className={`${input} ${attempted && errors.title ? invalidBorder : ''}`}
              />
              <FieldError isDark={isDark} message={attempted && errors.title} />
            </div>
            <div>
              <FieldLabel htmlFor={`${formId}-medium`}>Medium</FieldLabel>
              <input
                id={`${formId}-medium`}
                type="text"
                value={medium}
                onChange={(e) => setMedium(e.target.value)}
                maxLength={160}
                placeholder="e.g. Rice paste on geru-washed paper"
                className={`${input} ${attempted && errors.medium ? invalidBorder : ''}`}
              />
              <FieldError isDark={isDark} message={attempted && errors.medium} />
            </div>
          </div>

          <WritingField
            id={`${formId}-description`}
            label="Description"
            placeholder="Describe what you have created (the scene, figures, composition, and motifs)."
            value={description}
            max={600}
            rows={4}
            isDark={isDark}
            isAiDisabled={isSubmissionsPaused}
            isRefining={isRefiningDescription}
            error={attempted && errors.description}
            aiError={refineDescriptionError}
            original={originalDescriptionDraft}
            suggestion={refinedDescriptionDraft}
            onChange={setDescription}
            onPaste={(e) => handleSafePaste(e, description, setDescription, 600)}
            onRefine={handleRefineDescription}
            onSuggestionDone={() => setRefinedDescriptionDraft(null)}
          />

          <WritingField
            id={`${formId}-statement`}
            label="Curatorial Reflection"
            placeholder="What inspired this work, and how does it honour the tradition?"
            value={statement}
            max={1200}
            rows={5}
            isDark={isDark}
            isAiDisabled={isSubmissionsPaused}
            isRefining={isRefiningStatement}
            error={attempted && errors.statement}
            aiError={refineStatementError}
            original={originalStatementDraft}
            suggestion={refinedStatementDraft}
            onChange={setStatement}
            onPaste={(e) => handleSafePaste(e, statement, setStatement, 1200)}
            onRefine={handleRefineStatement}
            onSuggestionDone={() => setRefinedStatementDraft(null)}
          />
        </section>

        <section aria-labelledby={`${formId}-image`} className={section}>
          <h2 id={`${formId}-image`} className={heading}>
            Artwork Image
          </h2>
          <p className="mt-2 text-base">Upload a photo from your device or paste a web image link.</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="sr-only peer"
            id={`${formId}-file`}
            onChange={(e) => loadFile(e.target.files?.[0])}
          />

          {!imageUrl ? (
            <div className="mt-5">
              <div role="group" aria-label="Artwork Image" className="flex flex-wrap gap-2 mb-4">
                <button
                  type="button"
                  aria-pressed={uploadMode === 'file'}
                  onClick={() => {
                    setUploadMode('file');
                    setImageError('');
                  }}
                  className={choice(isDark, uploadMode === 'file')}
                >
                  Upload Local File
                </button>
                <button
                  type="button"
                  aria-pressed={uploadMode === 'url'}
                  onClick={() => {
                    setUploadMode('url');
                    setImageError('');
                  }}
                  className={choice(isDark, uploadMode === 'url')}
                >
                  Image URL Link
                </button>
              </div>

              {uploadMode === 'file' ? (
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
                  className={`min-h-64 p-6 flex flex-col items-center justify-center gap-2 text-center rounded-xl border-2 border-dashed cursor-pointer ${
                    isDragging
                      ? isDark
                        ? 'border-marigold bg-night-raised'
                        : 'border-madder bg-mist-deep'
                      : attempted && errors.image
                        ? `${panel} ${isDark ? 'border-coral' : 'border-madder'}`
                        : `${panel} ${isDark ? 'border-night-line hover:border-marigold' : 'border-line-strong hover:border-madder'}`
                  }`}
                >
                  <span className="font-serif text-2xl">
                    {isCompressing ? 'Compressing artwork for gallery archive…' : 'Drag and drop your artwork here'}
                  </span>
                  {!isCompressing && (
                    <span className="text-base">or click to choose a file from your device</span>
                  )}
                </label>
              ) : (
                <div className={`p-5 sm:p-6 ${panel}`}>
                  <FieldLabel
                    htmlFor={`${formId}-image-link`}
                    hint="Provide a direct link to an image (e.g. JPG, PNG, WebP) hosted online. It will be preloaded, verified, and saved as an archival asset."
                  >
                    Paste Public Image Link
                  </FieldLabel>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      id={`${formId}-image-link`}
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
                      className={input}
                    />
                    <button
                      type="button"
                      onClick={handleApplyImageUrl}
                      disabled={isVerifyingUrl || !imageUrlInput.trim()}
                      className={`${primaryButton(isDark)} shrink-0`}
                    >
                      {isVerifyingUrl ? 'Verifying & Loading…' : 'Apply Link'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className={`mt-5 p-3 flex flex-wrap items-center gap-x-5 gap-y-2 ${panel}`}>
              <img src={imageUrl} alt="" className="w-14 h-14 rounded-lg object-cover shrink-0" />
              <span className="min-w-0 grow basis-32 truncate font-semibold">{imageName}</span>
              <button type="button" onClick={() => fileInputRef.current?.click()} className={linkButton}>
                Replace
              </button>
              <button type="button" onClick={handleRemoveImage} className={linkButton}>
                Remove
              </button>
            </div>
          )}
          <FieldError isDark={isDark} message={imageError || (attempted && errors.image)} />
        </section>

        <section aria-labelledby={`${formId}-pins`} className={section}>
          <h2 id={`${formId}-pins`} className={heading}>
            Motif Pin Studio
          </h2>
          <p className="mt-2 text-base">
            Click anywhere on your artwork to drop a numbered pin, then name the motif. Up to {MAX_TRIBUTE_MOTIFS} pins.
          </p>
          {!imageUrl ? (
            <p className={`mt-5 p-8 text-center ${panel}`}>Upload an image above to start marking motifs.</p>
          ) : (
            <div className="mt-5 grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-6 items-start">
              <div className={`flex justify-center p-3 ${panel}`}>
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
                      className={pin}
                      style={{ left: `${p.x}%`, top: `${p.y}%` }}
                    >
                      {i + 1}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-xl">Dropped Pins</h3>
                  <span>
                    {pins.length} / {MAX_TRIBUTE_MOTIFS}
                  </span>
                </div>
                {pins.length === 0 ? (
                  <p className="mt-2 text-base">No pins yet. Click on the artwork to add one.</p>
                ) : (
                  <ul className="list-none p-0 mt-3 space-y-3">
                    {pins.map((p, i) => (
                      <li key={p.key} className="flex items-center gap-3">
                        <span className="w-6 shrink-0 font-serif text-xl text-right">{i + 1}</span>
                        <input
                          type="text"
                          value={p.title}
                          onChange={(e) => updatePinTitle(p.key, e.target.value)}
                          maxLength={60}
                          placeholder="Name this motif"
                          aria-label={`Name for motif ${i + 1}`}
                          className={`${input} ${attempted && !p.title.trim() ? invalidBorder : ''}`}
                        />
                        <button
                          type="button"
                          onClick={() => removePin(p.key)}
                          aria-label={`Remove motif ${i + 1}`}
                          className={`${iconButton(isDark)} shrink-0`}
                        >
                          <Trash size={18} monochrome />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                {pins.length >= MAX_TRIBUTE_MOTIFS && (
                  <p className="mt-3 text-base">
                    You have reached the {MAX_TRIBUTE_MOTIFS}-pin limit. Remove a pin to add another.
                  </p>
                )}
                <FieldError isDark={isDark} message={attempted && errors.pins} />
              </div>
            </div>
          )}
        </section>

        <section aria-labelledby={`${formId}-pigments`} className={section}>
          <h2 id={`${formId}-pigments`} className={heading}>
            Pigment Swatch Builder
          </h2>
          <p className="mt-2 text-base">Record the mineral and botanical colours in your work.</p>
          <div className="mt-5 flex flex-wrap items-end gap-4">
            <div>
              <FieldLabel htmlFor={`${formId}-hex-picker`}>Colour</FieldLabel>
              <input
                id={`${formId}-hex-picker`}
                type="color"
                value={HEX_PATTERN.test(swatchHex) ? swatchHex : '#000000'}
                onChange={(e) => setSwatchHex(e.target.value.toUpperCase())}
                className={`h-11.5 w-20 p-1 rounded-lg border cursor-pointer ${
                  isDark ? 'bg-night border-night-line' : 'bg-paper border-line-strong'
                }`}
              />
            </div>
            <div className="w-32">
              <FieldLabel htmlFor={`${formId}-hex`}>Hex Code</FieldLabel>
              <input
                id={`${formId}-hex`}
                type="text"
                value={swatchHex}
                onChange={(e) => {
                  const v = e.target.value.trim();
                  setSwatchHex(v.startsWith('#') ? v : `#${v}`);
                }}
                maxLength={7}
                className={`${input} uppercase`}
              />
            </div>
            <div className="grow min-w-48">
              <FieldLabel htmlFor={`${formId}-pigment`}>Pigment Name</FieldLabel>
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
                className={input}
              />
            </div>
            <button type="button" onClick={handleAddSwatch} className={quietButton(isDark)}>
              <Plus size={18} monochrome />
              Add Swatch
            </button>
          </div>
          <FieldError isDark={isDark} message={swatchError} />

          {swatches.length === 0 ? (
            <p className="mt-5 text-base">No swatches added yet.</p>
          ) : (
            <ul className="list-none p-0 mt-5 flex flex-wrap gap-3">
              {swatches.map((s, i) => (
                <li key={`${s.hex}-${i}`} className={`flex items-center gap-3 ${panel}`}>
                  <span className="w-11 h-11 rounded-l-xl shrink-0" style={{ backgroundColor: s.hex }} />
                  <span className="font-semibold">{s.label}</span>
                  <span>{s.hex}</span>
                  <button
                    type="button"
                    onClick={() => removeSwatch(i)}
                    aria-label={`Remove swatch ${s.label}`}
                    className={iconButton(isDark)}
                  >
                    <Trash size={18} monochrome />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Send */}
        <section className="space-y-5">
          {attempted && errorList.length > 0 && (
            <Notice isDark={isDark} tone="problem">
              <p className="font-bold">Please complete the following before publishing:</p>
              <ul className="list-disc pl-5 mt-1">
                {errorList.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            </Notice>
          )}
          {publishError && (
            <Notice isDark={isDark} tone="problem">
              {publishError}
            </Notice>
          )}
          {draftSavedNotice && (
            <Notice isDark={isDark} tone="done" onDismiss={() => setDraftSavedNotice('')}>
              {draftSavedNotice}
            </Notice>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={
                isBusy ||
                isCompressing ||
                isVerifyingUrl ||
                isSubmissionsPaused ||
                verifyModalState === 'evaluating'
              }
              className={primaryButton(isDark)}
            >
              {isSubmissionsPaused ? 'Submissions Locked' : isPublishing ? 'Publishing Tribute…' : 'Submit Tribute'}
            </button>
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={isBusy || isCompressing || isVerifyingUrl || isSubmissionsPaused}
              className={quietButton(isDark)}
            >
              {isSavingDraft ? 'Saving Draft…' : 'Save as Draft'}
            </button>
            <button type="button" onClick={onCancel} disabled={isBusy} className={`${linkButton} px-3`}>
              Cancel / Return to Lineage Hall
            </button>
          </div>
        </section>
      </form>

      {/* Check before posting */}
      {verifyModalState !== 'idle' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${formId}-verify-title`}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/80"
        >
          <div
            className={`w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 sm:p-9 text-base rounded-2xl ${
              isDark ? 'bg-night-card text-moon border border-night-line' : 'bg-paper-card text-ink'
            }`}
          >
            {verifyModalState === 'evaluating' && (
              <>
                <h2 id={`${formId}-verify-title`} className="text-3xl" role="status">
                  Reviewing tribute against archive standards with KalāKathā AI...
                </h2>
                <p className="mt-3">
                  Verifying metadata, motif documentation, and tradition alignment before archival publication.
                </p>
              </>
            )}

            {verifyModalState === 'spam_blocked' && (
              <>
                <div className="flex items-start justify-between gap-4">
                  <h2 id={`${formId}-verify-title`} className="text-3xl">
                    Unable to Accept Tribute Submission
                  </h2>
                  {closeDialog}
                </div>
                <div className="mt-3" role="alert">
                  <p className="font-semibold">Why this content cannot be submitted:</p>
                  <p>{spamAlertMessage}</p>
                </div>
                <button
                  type="button"
                  autoFocus
                  onClick={() => setVerifyModalState('idle')}
                  className={`mt-6 ${primaryButton(isDark)}`}
                >
                  Return to Form &amp; Edit
                </button>
              </>
            )}

            {verifyModalState === 'pending_submitted' && (
              <>
                <h2 id={`${formId}-verify-title`} className="text-3xl">
                  Archival Review Ingress
                </h2>
                <p className="mt-3">
                  Your tribute has been submitted to the archival queue and will appear in the Hall of Living Lineage once approved by a curator.
                </p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    setVerifyModalState('idle');
                    if (pendingSuccessTribute) onPublish(pendingSuccessTribute);
                  }}
                  className={`mt-6 ${primaryButton(isDark)}`}
                >
                  Continue to Hall of Living Lineage
                </button>
              </>
            )}

            {verifyModalState === 'tradition_mismatch' && detectedTraditionId && traditionId && (
              <>
                <div className="flex items-start justify-between gap-4">
                  <h2 id={`${formId}-verify-title`} className="text-3xl">
                    Tradition Alignment Check
                  </h2>
                  {closeDialog}
                </div>
                <p className="mt-3">
                  KalāKathā AI Advisory: This visual style closely resembles{' '}
                  <strong>{TRIBUTE_TRADITION_LABELS[detectedTraditionId]}</strong>. Did you intend to select{' '}
                  <strong>{TRIBUTE_TRADITION_LABELS[detectedTraditionId]}</strong>?
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setTraditionLabel(TRIBUTE_TRADITION_LABELS[detectedTraditionId]);
                      executePublish(detectedTraditionId);
                    }}
                    className={primaryButton(isDark)}
                  >
                    Update Tradition to {TRIBUTE_TRADITION_LABELS[detectedTraditionId]}
                  </button>
                  <button
                    type="button"
                    onClick={() => executePublish(traditionId)}
                    className={quietButton(isDark)}
                  >
                    Proceed with {TRIBUTE_TRADITION_LABELS[traditionId]}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {pasteNotice && (
        <div
          role="status"
          className="fixed bottom-6 left-4 right-4 sm:right-auto sm:max-w-sm z-50 px-5 py-4 text-base font-semibold rounded-xl shadow-xl bg-ink text-paper"
        >
          {pasteNotice}
        </div>
      )}
    </div>
  );
};
