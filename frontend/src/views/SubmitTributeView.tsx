import React, { useEffect, useId, useRef, useState } from 'react';
import { Plus, Trash } from '../components/ArchivalIcons';
import { AnonymousChoice } from '../components/AnonymousChoice';
import {
  AiSuggestion,
  FieldError,
  FieldLabel,
  Notice,
  SelectField,
  errorText,
} from '../components/FormParts';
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
        {isRefining ? 'The AI is reading it' : 'Help me with the wording (AI)'}
      </button>
      <span className={value.length >= max * 0.85 ? 'font-bold' : ''}>
        {value.length} of {max}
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
    initialDraft?.imageUrl ? 'Picture from your draft' : ''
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
    setPasteNotice('That was too long, so the end was cut off.');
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
      setImageError('Choose a JPG, PNG, WebP or GIF picture.');
      return;
    }
    if (file.size > MAX_RAW_IMAGE_UPLOAD_BYTES) {
      setImageError('That picture is larger than 15 MB. Choose a smaller one.');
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
      setImageError('This picture could not be opened. Try another one.');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleApplyImageUrl = async () => {
    const rawUrl = imageUrlInput.trim();
    if (!rawUrl) {
      setImageError('Paste the link to a picture.');
      return;
    }
    if (!isSafeExternalImageUrl(rawUrl)) {
      setImageError('The link has to start with https:// and lead straight to a picture.');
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
          reject(new Error('The picture behind this link could not be opened. Check the link, or choose a file instead.'));
        testImg.src = rawUrl;
      });

      // 2. Draw onto an off-screen canvas to convert into Base64 (max 1600px, JPEG 0.8)
      const compressedBase64 = await compressImage(rawUrl, 1600, 0.8);
      setImageUrl(compressedBase64);
      setOriginalFile(null);
      setImageName('Picture from a link');
      setPins([]);
      setImageUrlInput('');
    } catch (err: unknown) {
      console.warn('Failed to process image URL:', err);
      setImageError(
        err instanceof Error
          ? err.message
          : 'The picture behind this link could not be opened. Check the link, or choose a file instead.'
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
      setSwatchError('Pick a colour first, or type a code like #8B4513.');
      return;
    }
    if (!label) {
      setSwatchError('Give this colour a name.');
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
      setRefineDescriptionError('Write something first, and then the AI can help with the wording.');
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
        err instanceof Error ? err.message : 'The AI is not available right now. Try again in a moment.'
      );
    } finally {
      setIsRefiningDescription(false);
    }
  };

  const handleRefineStatement = async () => {
    if (isRefiningStatement || isSubmissionsPaused) return;
    const raw = statement.trim();
    if (!raw) {
      setRefineStatementError('Write something first, and then the AI can help with the wording.');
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
        err instanceof Error ? err.message : 'The AI is not available right now. Try again in a moment.'
      );
    } finally {
      setIsRefiningStatement(false);
    }
  };

  // Validation
  const errors = {
    tradition: !traditionId ? 'Choose which art it is.' : '',
    artistName: !isAnonymous && !artistName.trim() && !currentUser?.isGuest ? 'Enter your name, or post anonymously.' : '',
    title: !title.trim() ? 'Give your artwork a title.' : '',
    medium: !medium.trim() ? 'Say what you made it with.' : '',
    description: !description.trim() ? 'Describe what is in the picture.' : '',
    statement: !statement.trim() ? 'Write why you made it.' : '',
    image: !imageUrl ? 'Add a picture of your artwork.' : '',
    pins: pins.some((p) => !p.title.trim()) ? 'Name every point you marked, or remove it.' : '',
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
      setDraftSavedNotice('Draft saved. You can find it in the Hall of Living Lineage, under Mine.');
    } catch (err: unknown) {
      console.warn('Could not save draft:', err);
      const isQuotaExceeded =
        err instanceof DOMException &&
        (err.name === 'QuotaExceededError' || err.code === 22 || err.code === 1014);

      if (isQuotaExceeded) {
        setStorageWarningBanner(
          'There is no space left on this device for drafts. You can still share the artwork straight away.'
        );
      } else {
        setPublishError('The draft could not be saved. Your work is still on this page. Check your connection and try again.');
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
      setPublishError('Your artwork could not be shared. Check your connection and try again.');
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
            'This doesn’t look like an artwork in one of the five styles. If it is one, try a clearer photo.'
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
          : 'The check before posting did not work. Check your connection and try again.'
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

  return (
    <div className="w-full">
      <PageHeader
        isDark={isDark}
        title="Share your artwork"
        intro="Paint, draw or print something in one of the five styles, take a photo and hang it in the Hall of Living Lineage."
        onBack={onCancel}
        backLabel="Hall of Living Lineage"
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
                New artworks can’t be shared at the moment. You can look around, and come back later.
              </Notice>
            )}
            {storageWarningBanner && (
              <Notice isDark={isDark} onDismiss={() => setStorageWarningBanner('')}>
                {storageWarningBanner}
              </Notice>
            )}
          </div>
        )}

        {/* Picture */}
        <section aria-labelledby={`${formId}-picture`} className={section}>
          <h2 id={`${formId}-picture`} className={heading}>
            Your picture
          </h2>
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
              <div role="group" aria-label="How to add the picture" className="flex flex-wrap gap-2 mb-4">
                <button
                  type="button"
                  aria-pressed={uploadMode === 'file'}
                  onClick={() => {
                    setUploadMode('file');
                    setImageError('');
                  }}
                  className={choice(isDark, uploadMode === 'file')}
                >
                  From this device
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
                  From a link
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
                    {isCompressing ? 'Getting your picture ready' : 'Choose a photo'}
                  </span>
                  {!isCompressing && <span className="text-base">or drop one here</span>}
                </label>
              ) : (
                <div className={`p-5 sm:p-6 ${panel}`}>
                  <FieldLabel
                    htmlFor={`${formId}-image-link`}
                    hint="The link has to lead straight to the picture, not to a page with the picture on it."
                  >
                    Link to the picture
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
                      placeholder="https://"
                      className={input}
                    />
                    <button
                      type="button"
                      onClick={handleApplyImageUrl}
                      disabled={isVerifyingUrl || !imageUrlInput.trim()}
                      className={`${primaryButton(isDark)} shrink-0`}
                    >
                      {isVerifyingUrl ? 'Opening' : 'Use this picture'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className={`mt-5 ${panel}`}>
              <div className="flex justify-center p-3 sm:p-5">
                <div
                  onClick={handleImageClick}
                  className={`relative inline-block max-w-full select-none ${
                    pins.length >= MAX_TRIBUTE_MOTIFS ? 'cursor-not-allowed' : 'cursor-crosshair'
                  }`}
                >
                  <img
                    src={imageUrl}
                    alt={title || 'Your artwork'}
                    draggable={false}
                    className="block w-auto max-w-full h-auto max-h-[65vh] rounded-lg"
                  />
                  {pins.map((p, i) => (
                    <span key={p.key} className={pin} style={{ left: `${p.x}%`, top: `${p.y}%` }}>
                      {i + 1}
                    </span>
                  ))}
                </div>
              </div>
              <div className="px-5 pb-4 flex flex-wrap items-center gap-x-6">
                <span className="min-w-0 truncate max-w-full">{imageName}</span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={linkButton}
                >
                  Choose another
                </button>
                <button type="button" onClick={handleRemoveImage} className={linkButton}>
                  Remove
                </button>
              </div>
            </div>
          )}
          <FieldError isDark={isDark} message={imageError || (attempted && errors.image)} />

          {/* Marked points */}
          {imageUrl && (
            <div className="mt-8">
              <h3 className="text-2xl">Point things out</h3>
              <p className="mt-1 text-base">
                Tap your picture to mark a detail, then write what it is. You can mark up to{' '}
                {MAX_TRIBUTE_MOTIFS}, or none.
              </p>
              {pins.length > 0 && (
                <ul className="list-none p-0 mt-4 space-y-3 max-w-xl">
                  {pins.map((p, i) => (
                    <li key={p.key} className="flex items-center gap-3">
                      <span className="w-6 shrink-0 font-serif text-xl text-right">{i + 1}</span>
                      <input
                        type="text"
                        value={p.title}
                        onChange={(e) => updatePinTitle(p.key, e.target.value)}
                        maxLength={60}
                        placeholder="For example, the tarpa player"
                        aria-label={`What is point ${i + 1}?`}
                        className={`${input} ${attempted && !p.title.trim() ? invalidBorder : ''}`}
                      />
                      <button
                        type="button"
                        onClick={() => removePin(p.key)}
                        aria-label={`Remove point ${i + 1}`}
                        className={`${iconButton(isDark)} shrink-0`}
                      >
                        <Trash size={18} monochrome />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <FieldError isDark={isDark} message={attempted && errors.pins} />
            </div>
          )}
        </section>

        {/* About the artwork */}
        <section aria-labelledby={`${formId}-about`} className={`${section} space-y-6`}>
          <h2 id={`${formId}-about`} className={heading}>
            About it
          </h2>

          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-6">
            <div>
              <FieldLabel htmlFor={`${formId}-title`}>Title</FieldLabel>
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
              <FieldLabel htmlFor={`${formId}-tradition`}>Which art is it?</FieldLabel>
              <SelectField
                id={`${formId}-tradition`}
                value={traditionLabel}
                onChange={setTraditionLabel}
                options={TRIBUTE_TRADITION_ORDER.map((k) => ({
                  value: TRIBUTE_TRADITION_LABELS[k],
                  label: TRIBUTE_TRADITION_LABELS[k],
                }))}
                placeholder="Choose one"
                isDark={isDark}
                invalid={attempted && !!errors.tradition}
              />
              <FieldError isDark={isDark} message={attempted && errors.tradition} />
            </div>
          </div>

          <div>
            <FieldLabel htmlFor={`${formId}-medium`}>What did you make it with?</FieldLabel>
            <input
              id={`${formId}-medium`}
              type="text"
              value={medium}
              onChange={(e) => setMedium(e.target.value)}
              maxLength={160}
              placeholder="For example, white poster paint on brown paper"
              className={`${input} ${attempted && errors.medium ? invalidBorder : ''}`}
            />
            <FieldError isDark={isDark} message={attempted && errors.medium} />
          </div>

          <WritingField
            id={`${formId}-description`}
            label="What is in the picture?"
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
            label="Why did you make it?"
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

        {/* Colours */}
        <section aria-labelledby={`${formId}-colours`} className={section}>
          <h2 id={`${formId}-colours`} className={heading}>
            Your colours
          </h2>
          <p className="mt-2 text-base">
            Add the colours you used and what they are. You can skip this.
          </p>
          <div className="mt-5 flex flex-wrap items-end gap-4">
            <div>
              <FieldLabel htmlFor={`${formId}-hex-picker`}>Colour</FieldLabel>
              <input
                id={`${formId}-hex-picker`}
                type="color"
                value={HEX_PATTERN.test(swatchHex) ? swatchHex : '#000000'}
                onChange={(e) => setSwatchHex(e.target.value.toUpperCase())}
                className={`h-11 w-20 p-1 rounded-lg border cursor-pointer ${
                  isDark ? 'bg-night border-night-line' : 'bg-paper border-line-strong'
                }`}
              />
            </div>
            <div className="grow min-w-48">
              <FieldLabel htmlFor={`${formId}-pigment`}>What is it?</FieldLabel>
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
                placeholder="For example, turmeric"
                className={input}
              />
            </div>
            <button type="button" onClick={handleAddSwatch} className={quietButton(isDark)}>
              <Plus size={18} monochrome />
              Add
            </button>
          </div>
          <FieldError isDark={isDark} message={swatchError} />

          {swatches.length > 0 && (
            <ul className="list-none p-0 mt-5 flex flex-wrap gap-3">
              {swatches.map((s, i) => (
                <li key={`${s.hex}-${i}`} className={`flex items-center gap-3 ${panel}`}>
                  <span className="w-11 h-11 rounded-l-xl shrink-0" style={{ backgroundColor: s.hex }} />
                  <span className="font-semibold">{s.label}</span>
                  <button
                    type="button"
                    onClick={() => removeSwatch(i)}
                    aria-label={`Remove ${s.label}`}
                    className={iconButton(isDark)}
                  >
                    <Trash size={18} monochrome />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Name */}
        <section aria-labelledby={`${formId}-name`} className={`${section} space-y-6`}>
          <h2 id={`${formId}-name`} className={heading}>
            Your name
          </h2>
          <AnonymousChoice
            id={`${formId}-anonymous`}
            checked={isAnonymous}
            onChange={setIsAnonymous}
            isDark={isDark}
          />
          {!isAnonymous && (
            <div className="max-w-md">
              <FieldLabel htmlFor={`${formId}-artist`}>Name to show</FieldLabel>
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
        </section>

        {/* Send */}
        <section className="space-y-5">
          {attempted && errorList.length > 0 && (
            <Notice isDark={isDark} tone="problem">
              <p className="font-bold">A few things are missing:</p>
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
              {isPublishing ? 'Sharing' : 'Share the artwork'}
            </button>
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={isBusy || isCompressing || isVerifyingUrl || isSubmissionsPaused}
              className={quietButton(isDark)}
            >
              {isSavingDraft ? 'Saving' : 'Save as a draft'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              disabled={isBusy}
              className={`${linkButton} px-3`}
            >
              Cancel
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
                  Having a look at your picture
                </h2>
                <p className="mt-3">
                  An AI checks that it is an artwork and which of the five arts it looks like. This
                  takes a few seconds.
                </p>
              </>
            )}

            {verifyModalState === 'spam_blocked' && (
              <>
                <h2 id={`${formId}-verify-title`} className="text-3xl">
                  This one can’t go up
                </h2>
                <p className="mt-3" role="alert">
                  {spamAlertMessage}
                </p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => setVerifyModalState('idle')}
                  className={`mt-6 ${primaryButton(isDark)}`}
                >
                  Go back and change it
                </button>
              </>
            )}

            {verifyModalState === 'pending_submitted' && (
              <>
                <h2 id={`${formId}-verify-title`} className="text-3xl">
                  Sent. Now it waits for approval
                </h2>
                <p className="mt-3">
                  Someone looks at every new artwork first. Yours will show up in the Hall of Living
                  Lineage as soon as it is approved. Until then you can find it there under Mine.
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
                  Go to the Hall
                </button>
              </>
            )}

            {verifyModalState === 'tradition_mismatch' && detectedTraditionId && traditionId && (
              <>
                <h2 id={`${formId}-verify-title`} className="text-3xl">
                  Is this {TRIBUTE_TRADITION_LABELS[detectedTraditionId]}?
                </h2>
                <p className="mt-3">
                  You chose {TRIBUTE_TRADITION_LABELS[traditionId]}, but to the AI it looks more like{' '}
                  {TRIBUTE_TRADITION_LABELS[detectedTraditionId]}. You know better, so you decide.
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
                    Change to {TRIBUTE_TRADITION_LABELS[detectedTraditionId]}
                  </button>
                  <button
                    type="button"
                    onClick={() => executePublish(traditionId)}
                    className={quietButton(isDark)}
                  >
                    Keep {TRIBUTE_TRADITION_LABELS[traditionId]}
                  </button>
                  <button
                    type="button"
                    onClick={() => setVerifyModalState('idle')}
                    className={`${linkButton} px-3`}
                  >
                    Go back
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
