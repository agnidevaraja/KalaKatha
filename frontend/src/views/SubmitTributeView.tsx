import React, { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowLeft,
  ImagePlus,
  Trash,
  Plus,
  RefreshSync,
  TerritorialPin,
  AlertCircle,
  Link as LinkIcon,
  Check,
  DeepamAI,
  SpotlightRosette,
  MudraAlert,
  AlertTriangle,
  CloseX,
  Clock,
} from '../components/ArchivalIcons';
import { AnonymousChoice } from '../components/AnonymousChoice';
import { ANONYMOUS_NAME } from '../services/privatePostService';
import { CustomSelect } from '../components/CustomSelect';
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
      console.warn('Could not sync draft to cloud, saving locally in session:', err);
      const isQuotaExceeded =
        err instanceof DOMException &&
        (err.name === 'QuotaExceededError' || err.code === 22 || err.code === 1014);

      if (isQuotaExceeded) {
        setStorageWarningBanner(
          'Storage quota reached. Artwork was compressed to preserve space, but local draft storage is limited. Consider submitting your tribute directly.'
        );
      } else {
        const fallbackId = activeDraftId || `draft-${Date.now()}`;
        setActiveDraftId(fallbackId);
        const savedTribute: CommunityTribute = {
          ...draftPayload,
          id: fallbackId,
          createdAt: initialDraft?.createdAt || new Date().toISOString(),
        };
        onSaveDraft?.(savedTribute);
        setDraftSavedNotice('Draft saved to your archive. You can resume it anytime from Hall of Living Lineage → My Submissions.');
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

  // Dynamic counter styling helper: normal -> warm amber at >= 85% -> soft crimson at 100%
  const getCounterStyle = (count: number, max: number) => {
    const ratio = count / max;
    if (ratio >= 1.0) {
      return 'text-rose-600 dark:text-rose-400 font-medium';
    }
    if (ratio >= 0.85) {
      return 'text-amber-600 dark:text-amber-400 font-semibold';
    }
    return 'text-current/50';
  };

  // Visual Border & Soft Ring Feedback with refined ambient glow
  const getInputGlowClass = (count: number, max: number, hasError: boolean) => {
    if (hasError) {
      return 'border-rose-500 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20';
    }
    const ratio = count / max;
    if (ratio >= 1.0) {
      return 'border-rose-400 ring-2 ring-rose-400/25 shadow-sm shadow-rose-500/10 transition-all duration-300';
    }
    if (ratio >= 0.85) {
      return 'border-amber-400 ring-2 ring-amber-400/20 shadow-sm shadow-amber-500/10 transition-all duration-300';
    }
    return isDark
      ? 'border-[#2C2621] focus:border-[#EBB146] focus:ring-2 focus:ring-[#EBB146]/20'
      : 'border-[#E0D7C7] focus:border-[#B33925] focus:ring-2 focus:ring-[#B33925]/15';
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
  const inputBaseCommon = `w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition-all duration-300 ${
    isDark
      ? 'bg-[#141210] text-[#EDE5D8] placeholder:text-[#EDE5D8]/40'
      : 'bg-[#FDFBF7] text-[#181513] placeholder:text-[#181513]/40'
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
    <div className="w-full max-w-full overflow-x-hidden pt-6 sm:pt-8 pb-12 md:pb-16">
      <div className="max-w-275 mx-auto px-4 sm:px-6 md:px-8 lg:px-12 space-y-8">
        {/* Back navigation */}
        <button
          onClick={onCancel}
          type="button"
          disabled={isPublishing}
          className={`inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold transition-colors group disabled:opacity-50 cursor-pointer ${
            isDark ? 'text-[#EBB146] hover:text-[#FAF6EE]' : 'text-[#B33925] hover:text-[#181513]'
          }`}
        >
          <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
          <span>Back to Lineage Hall</span>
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

        {/* Storage Safety Warning Banner */}
        {storageWarningBanner && (
          <div
            role="alert"
            className={`w-full p-4 sm:p-5 rounded-2xl border flex items-start gap-3.5 shadow-sm transition-colors ${
              isDark
                ? 'bg-amber-950/30 border-amber-500/40 text-amber-200'
                : 'bg-amber-50 border-amber-300 text-amber-900'
            }`}
          >
            <AlertTriangle size={20} className="text-amber-500 shrink-0 mt-0.5" />
            <div className="flex-1 space-y-0.5 text-xs sm:text-sm">
              <span className="font-bold uppercase tracking-wider block font-mono text-[11px]">
                Storage Safety Notice
              </span>
              <p className="opacity-90 leading-relaxed">{storageWarningBanner}</p>
            </div>
            <button
              type="button"
              onClick={() => setStorageWarningBanner('')}
              className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-current cursor-pointer"
            >
              <CloseX size={16} />
            </button>
          </div>
        )}

        {/* Header */}
        <header className="space-y-2">
          <span className={`text-xs uppercase tracking-widest font-bold block ${labelText}`}>
            Creator Studio
          </span>
          <h1
            className={`font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight scroll-mt-24 ${
              isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
            }`}
          >
            Submit Your Tribute
          </h1>
          <p className="font-serif italic text-base sm:text-lg text-current/85 max-w-3xl leading-relaxed">
            Exhibit your work in the Hall of Living Lineage. Describe it, mark the motifs you painted,
            and record the pigments you used.
          </p>
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs leading-relaxed mt-1 ${
              isDark
                ? 'bg-[#181614] border-[#EBB146]/30 text-[#EDE5D8]'
                : 'bg-[#F5EFE4]/80 border-[#B33925]/25 text-[#181513]'
            }`}
          >
            <SpotlightRosette size={14} className={`shrink-0 ${labelText}`} />
            <span>
              <strong className={`font-semibold uppercase tracking-wider text-[11px] ${labelText}`}>
                Homepage Exhibition Spotlight:
              </strong>{' '}
              Detailed artworks with decoded motifs and pigment swatches are prioritized and featured directly on the KalāKathā Homepage showcase.
            </span>
          </div>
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
            <AnonymousChoice
              id={`${formId}-anonymous`}
              checked={isAnonymous}
              onChange={setIsAnonymous}
              isDark={isDark}
            />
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
              {!isAnonymous && (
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
              )}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor={`${formId}-title`} className="text-[11px] uppercase tracking-wider font-semibold opacity-80">
                    Title
                  </label>
                  <span className={`text-[11px] font-mono transition-colors ${getCounterStyle(title.length, 120)}`}>
                    {title.length} / 120
                  </span>
                </div>
                <input
                  id={`${formId}-title`}
                  type="text"
                  value={title}
                  onChange={(e) => {
                    if (e.target.value.length <= 120) {
                      setTitle(e.target.value);
                    }
                  }}
                  onPaste={(e) => handleSafePaste(e, title, setTitle, 120)}
                  maxLength={120}
                  className={`${inputBaseCommon} ${getInputGlowClass(title.length, 120, attempted && !!errors.title)}`}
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

              {/* Description with dynamic character counter (600 limit) & Refine with KalāKathā AI */}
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
                  onPaste={(e) => handleSafePaste(e, description, setDescription, 600)}
                  rows={3}
                  maxLength={600}
                  placeholder="Describe what you have created (the scene, figures, composition, and motifs)."
                  className={`${inputBaseCommon} resize-y min-h-21 ${getInputGlowClass(
                    description.length,
                    600,
                    attempted && !!errors.description
                  )}`}
                />
                <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
                  <div>
                    {attempted && errors.description && (
                      <p className={fieldError}>{errors.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 ml-auto">
                    <span className={`text-[11px] font-mono transition-colors ${getCounterStyle(description.length, 600)}`}>
                      {description.length} / 600
                    </span>
                    <button
                      type="button"
                      onClick={handleRefineDescription}
                      disabled={isRefiningDescription || isSubmissionsPaused}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 ${secondaryBtn}`}
                    >
                      {isRefiningDescription ? (
                        <>
                          <RefreshSync size={12} className="animate-spin" />
                          <span>Refining...</span>
                        </>
                      ) : (
                        <>
                          <DeepamAI size={12} />
                          <span>Refine with KalāKathā AI</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {refineDescriptionError && (
                  <div className="mt-2 p-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-xs text-rose-500 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <AlertCircle size={13} className="shrink-0" />
                      <span>{refineDescriptionError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRefineDescriptionError('')}
                      className="p-0.5 rounded hover:bg-rose-500/20 text-rose-500 cursor-pointer"
                    >
                      <CloseX size={12} />
                    </button>
                  </div>
                )}

                {/* Description Suggestion Preview Box */}
                {refinedDescriptionDraft !== null && (
                  <div
                    className={`mt-3 rounded-xl border p-4 space-y-4 transition-all ${
                      isDark ? 'bg-[#141210] border-[#2C2621]' : 'bg-[#F4EFE5] border-[#E2DACD]'
                    }`}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div
                        className={`rounded-lg border p-3.5 space-y-1.5 ${
                          isDark ? 'bg-[#181614] border-[#2C2621]' : 'bg-[#FAF6EE] border-[#E0D7C7]'
                        }`}
                      >
                        <span className="block text-[10px] font-mono uppercase tracking-wider font-semibold opacity-65">
                          Original Draft
                        </span>
                        <p className="text-xs leading-relaxed whitespace-pre-wrap text-current/80">
                          {originalDescriptionDraft}
                        </p>
                      </div>
                      <div
                        className={`rounded-lg border p-3.5 space-y-1.5 ${
                          isDark
                            ? 'bg-[#181614] border-[#EBB146]/40'
                            : 'bg-[#FAF6EE] border-[#B33925]/35'
                        }`}
                      >
                        <span className={`block text-[10px] font-mono uppercase tracking-wider font-semibold ${labelText}`}>
                          KalāKathā AI Suggestion
                        </span>
                        <p className="text-xs leading-relaxed whitespace-pre-wrap">
                          {refinedDescriptionDraft}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-current/10">
                      <button
                        type="button"
                        onClick={() => setRefinedDescriptionDraft(null)}
                        className={`px-3.5 py-1.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${secondaryBtn}`}
                      >
                        Keep Original
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDescription(refinedDescriptionDraft.slice(0, 600));
                          setRefinedDescriptionDraft(null);
                        }}
                        className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer ${primaryBtn}`}
                      >
                        <Check size={13} />
                        <span>Accept Changes</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Curatorial Reflection with dynamic character counter (1200 limit) & Refine with KalāKathā AI */}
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
                  onPaste={(e) => handleSafePaste(e, statement, setStatement, 1200)}
                  rows={5}
                  maxLength={1200}
                  placeholder="What inspired this work, and how does it honour the tradition?"
                  className={`${inputBaseCommon} resize-y min-h-30 ${getInputGlowClass(
                    statement.length,
                    1200,
                    attempted && !!errors.statement
                  )}`}
                />
                <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
                  <div>
                    {attempted && errors.statement && (
                      <p className={fieldError}>{errors.statement}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 ml-auto">
                    <span className={`text-[11px] font-mono transition-colors ${getCounterStyle(statement.length, 1200)}`}>
                      {statement.length} / 1200
                    </span>
                    <button
                      type="button"
                      onClick={handleRefineStatement}
                      disabled={isRefiningStatement || isSubmissionsPaused}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 ${secondaryBtn}`}
                    >
                      {isRefiningStatement ? (
                        <>
                          <RefreshSync size={12} className="animate-spin" />
                          <span>Refining...</span>
                        </>
                      ) : (
                        <>
                          <DeepamAI size={12} />
                          <span>Refine with KalāKathā AI</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {refineStatementError && (
                  <div className="mt-2 p-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-xs text-rose-500 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <AlertCircle size={13} className="shrink-0" />
                      <span>{refineStatementError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRefineStatementError('')}
                      className="p-0.5 rounded hover:bg-rose-500/20 text-rose-500 cursor-pointer"
                    >
                      <CloseX size={12} />
                    </button>
                  </div>
                )}

                {/* Curatorial Reflection Suggestion Preview Box */}
                {refinedStatementDraft !== null && (
                  <div
                    className={`mt-3 rounded-xl border p-4 space-y-4 transition-all ${
                      isDark ? 'bg-[#141210] border-[#2C2621]' : 'bg-[#F4EFE5] border-[#E2DACD]'
                    }`}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div
                        className={`rounded-lg border p-3.5 space-y-1.5 ${
                          isDark ? 'bg-[#181614] border-[#2C2621]' : 'bg-[#FAF6EE] border-[#E0D7C7]'
                        }`}
                      >
                        <span className="block text-[10px] font-mono uppercase tracking-wider font-semibold opacity-65">
                          Original Draft
                        </span>
                        <p className="text-xs leading-relaxed whitespace-pre-wrap text-current/80">
                          {originalStatementDraft}
                        </p>
                      </div>
                      <div
                        className={`rounded-lg border p-3.5 space-y-1.5 ${
                          isDark
                            ? 'bg-[#181614] border-[#EBB146]/40'
                            : 'bg-[#FAF6EE] border-[#B33925]/35'
                        }`}
                      >
                        <span className={`block text-[10px] font-mono uppercase tracking-wider font-semibold ${labelText}`}>
                          KalāKathā AI Suggestion
                        </span>
                        <p className="text-xs leading-relaxed whitespace-pre-wrap">
                          {refinedStatementDraft}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-current/10">
                      <button
                        type="button"
                        onClick={() => setRefinedStatementDraft(null)}
                        className={`px-3.5 py-1.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${secondaryBtn}`}
                      >
                        Keep Original
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setStatement(refinedStatementDraft.slice(0, 1200));
                          setRefinedStatementDraft(null);
                        }}
                        className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer ${primaryBtn}`}
                      >
                        <Check size={13} />
                        <span>Accept Changes</span>
                      </button>
                    </div>
                  </div>
                )}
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
                {/* Dual Mode Switcher Tabs */}
                <div
                  role="tablist"
                  className={`inline-flex p-1 rounded-xl border text-xs font-semibold ${
                    isDark ? 'bg-[#141210] border-[#2C2621]' : 'bg-[#F4EFE5] border-[#E2DACD]'
                  }`}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={uploadMode === 'file'}
                    onClick={() => {
                      setUploadMode('file');
                      setImageError('');
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-all cursor-pointer ${
                      uploadMode === 'file'
                        ? isDark
                          ? 'bg-[#EBB146] text-[#0D0C0B] shadow-sm font-bold'
                          : 'bg-[#B33925] text-[#FAF6EE] shadow-sm font-bold'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <ImagePlus size={14} monochrome={uploadMode === 'file' && !isDark} />
                    <span>Upload Local File</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={uploadMode === 'url'}
                    onClick={() => {
                      setUploadMode('url');
                      setImageError('');
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-all cursor-pointer ${
                      uploadMode === 'url'
                        ? isDark
                          ? 'bg-[#EBB146] text-[#0D0C0B] shadow-sm font-bold'
                          : 'bg-[#B33925] text-[#FAF6EE] shadow-sm font-bold'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <LinkIcon size={14} monochrome={uploadMode === 'url' && !isDark} />
                    <span>Image URL Link</span>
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
                      {isCompressing ? <RefreshSync size={24} className="animate-spin" /> : <ImagePlus size={24} />}
                    </span>
                    <span className="font-serif text-lg">
                      {isCompressing ? 'Compressing artwork for gallery archive…' : 'Drag and drop your artwork here'}
                    </span>
                    <span className="text-xs text-current/65">or click to choose a file from your device</span>
                  </label>
                ) : (
                  <div
                    className={`p-6 rounded-xl border space-y-4 ${
                      isDark ? 'bg-[#141210] border-[#2C2621]' : 'bg-[#FDFBF7] border-[#E0D7C7]'
                    }`}
                  >
                    <div className="space-y-1">
                      <span className="text-xs font-semibold uppercase tracking-wider block opacity-90">
                        Paste Public Image Link
                      </span>
                      <p className="text-xs text-current/65">
                        Provide a direct link to an image (e.g. JPG, PNG, WebP) hosted online. It will be preloaded, verified, and saved as an archival asset.
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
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
                        className={`${inputBase} grow`}
                      />
                      <button
                        type="button"
                        onClick={handleApplyImageUrl}
                        disabled={isVerifyingUrl || !imageUrlInput.trim()}
                        className={`inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer shrink-0 disabled:opacity-50 ${secondaryBtn}`}
                      >
                        {isVerifyingUrl ? <RefreshSync size={13} className="animate-spin" /> : <Check size={13} />}
                        <span>{isVerifyingUrl ? 'Verifying & Loading…' : 'Apply Link'}</span>
                      </button>
                    </div>
                  </div>
                )}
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
                    <RefreshSync size={13} />
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-500/50 text-rose-500 hover:bg-rose-500/10 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    <Trash size={13} />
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
                <TerritorialPin size={22} />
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
                            <Trash size={15} />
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
                    className={`h-10.5 w-12 rounded-lg border cursor-pointer p-1 ${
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
              <div className="grow">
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
                className={`inline-flex items-center justify-center gap-1.5 px-4 h-10.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${secondaryBtn}`}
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
                      <Trash size={12} />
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
            {draftSavedNotice && (
              <div
                role="status"
                aria-live="polite"
                className="p-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs sm:text-sm flex items-center justify-between gap-2.5 text-emerald-600 dark:text-emerald-400"
              >
                <div className="flex items-center gap-2">
                  <Check size={16} className="shrink-0" />
                  <span>{draftSavedNotice}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setDraftSavedNotice('')}
                  aria-label="Dismiss draft notice"
                  className="p-1 rounded hover:bg-emerald-500/20 cursor-pointer"
                >
                  <CloseX size={14} />
                </button>
              </div>
            )}
            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
              <button
                type="button"
                onClick={onCancel}
                disabled={isPublishing || isSavingDraft}
                className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 ${secondaryBtn}`}
              >
                <ArrowLeft size={14} />
                Cancel / Return to Lineage Hall
              </button>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  disabled={
                    isSavingDraft ||
                    isPublishing ||
                    isCompressing ||
                    isVerifyingUrl ||
                    isSubmissionsPaused
                  }
                  className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 ${secondaryBtn}`}
                >
                  {isSavingDraft && <RefreshSync size={14} className="animate-spin" />}
                  <span>{isSavingDraft ? 'Saving Draft…' : 'Save as Draft'}</span>
                </button>
                <button
                  type="submit"
                  disabled={
                    isPublishing ||
                    isSavingDraft ||
                    isCompressing ||
                    isVerifyingUrl ||
                    isSubmissionsPaused ||
                    verifyModalState === 'evaluating'
                  }
                  className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-md ${
                    isSubmissionsPaused
                      ? 'opacity-40 cursor-not-allowed bg-current/20'
                      : `cursor-pointer disabled:opacity-60 ${primaryBtn}`
                  }`}
                >
                  {isPublishing && <RefreshSync size={14} className="animate-spin" />}
                  <span>
                    {isSubmissionsPaused
                      ? 'Submissions Locked'
                      : isPublishing
                      ? 'Publishing Tribute…'
                      : 'Submit Tribute'}
                  </span>
                </button>
              </div>
            </div>
          </section>
        </form>
      </div>

      {/* Pre-Submission Verification Modal (Intercepting "Submit Tribute") */}
      {verifyModalState !== 'idle' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${formId}-verify-modal-title`}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border p-6 sm:p-7 shadow-2xl space-y-5 ${
              isDark
                ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]'
                : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
            }`}
          >
            {/* State A: Evaluating */}
            {verifyModalState === 'evaluating' && (
              <div className="py-6 flex flex-col items-center justify-center text-center space-y-4">
                <div
                  className={`w-14 h-14 rounded-full flex items-center justify-center border ${
                    isDark
                      ? 'bg-[#EBB146]/10 border-[#EBB146]/30 text-[#EBB146]'
                      : 'bg-[#B33925]/10 border-[#B33925]/25 text-[#B33925]'
                  }`}
                >
                  <RefreshSync size={24} className="animate-spin" />
                </div>
                <div className="space-y-1.5">
                  <span className={`text-[10px] font-mono uppercase tracking-widest font-bold block ${labelText}`}>
                    Curatorial Pre-Flight Check
                  </span>
                  <h3 id={`${formId}-verify-modal-title`} className="font-serif text-xl sm:text-2xl font-normal">
                    Reviewing tribute against archive standards with KalāKathā AI...
                  </h3>
                  <p className="text-xs text-current/65 max-w-sm mx-auto leading-relaxed">
                    Verifying metadata, motif documentation, and tradition alignment before archival publication.
                  </p>
                </div>
              </div>
            )}

            {/* State B: Spam or Inappropriate Content Alert (Blocking) */}
            {verifyModalState === 'spam_blocked' && (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3 border-b border-current/10 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center bg-rose-500/15 text-rose-500 border border-rose-500/30 shrink-0">
                      <MudraAlert size={20} />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest font-bold block text-rose-500">
                        Submission Blocked · Archive Policy
                      </span>
                      <h3 id={`${formId}-verify-modal-title`} className="font-serif text-xl font-normal mt-0.5">
                        Unable to Accept Tribute Submission
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setVerifyModalState('idle')}
                    aria-label="Close modal"
                    className="p-1.5 rounded-lg text-current/60 hover:text-current hover:bg-current/10 transition-colors cursor-pointer"
                  >
                    <CloseX size={18} />
                  </button>
                </div>

                <div
                  role="alert"
                  className="p-4 rounded-xl border border-rose-500/40 bg-rose-500/10 text-xs sm:text-sm leading-relaxed space-y-2"
                >
                  <p className="font-semibold text-rose-500">
                    Why this content cannot be submitted:
                  </p>
                  <p className="text-current/90">{spamAlertMessage}</p>
                </div>

                <div className="flex items-center justify-end pt-2 border-t border-current/10">
                  <button
                    type="button"
                    onClick={() => setVerifyModalState('idle')}
                    className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer ${primaryBtn}`}
                  >
                    <span>Return to Form &amp; Edit</span>
                  </button>
                </div>
              </div>
            )}

            {/* State C: Tradition Mismatch Advisory (Non-Blocking) */}
            {verifyModalState === 'pending_submitted' && (
              <div className="p-6 sm:p-8 text-center space-y-4">
                <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center bg-amber-500/10 text-amber-600 border border-amber-500/30">
                  <Clock size={32} />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-amber-600 font-bold block">
                    Moderation Queue Active
                  </span>
                  <h3 className="font-serif text-2xl font-normal">
                    Archival Review Ingress
                  </h3>
                </div>
                <p className="text-sm opacity-80 leading-relaxed max-w-md mx-auto">
                  Your tribute has been submitted to the archival queue and will appear in the Hall of Living Lineage once approved by a curator.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setVerifyModalState('idle');
                      if (pendingSuccessTribute) {
                        onPublish(pendingSuccessTribute);
                      }
                    }}
                    className={`px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                      isDark ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#F2BE5E]' : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#C9422D]'
                    }`}
                  >
                    Continue to Hall of Living Lineage
                  </button>
                </div>
              </div>
            )}

            {verifyModalState === 'tradition_mismatch' && detectedTraditionId && traditionId && (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3 border-b border-current/10 pb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center border shrink-0 ${
                        isDark
                          ? 'bg-[#EBB146]/15 border-[#EBB146]/40 text-[#EBB146]'
                          : 'bg-[#B33925]/10 border-[#B33925]/30 text-[#B33925]'
                      }`}
                    >
                      <AlertTriangle size={20} />
                    </div>
                    <div>
                      <span className={`text-[10px] font-mono uppercase tracking-widest font-bold block ${labelText}`}>
                        Curatorial Advisory with KalāKathā AI
                      </span>
                      <h3 id={`${formId}-verify-modal-title`} className="font-serif text-xl font-normal mt-0.5">
                        Tradition Alignment Check
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setVerifyModalState('idle')}
                    aria-label="Close modal"
                    className="p-1.5 rounded-lg text-current/60 hover:text-current hover:bg-current/10 transition-colors cursor-pointer"
                  >
                    <CloseX size={18} />
                  </button>
                </div>

                <div
                  role="region"
                  aria-label="KalāKathā AI Advisory"
                  className={`p-4 rounded-xl border text-xs sm:text-sm leading-relaxed ${
                    isDark
                      ? 'bg-[#141210] border-[#EBB146]/40 text-[#EDE5D8]'
                      : 'bg-[#F4EFE5] border-[#B33925]/35 text-[#181513]'
                  }`}
                >
                  <p>
                    KalāKathā AI Advisory: This visual style closely resembles{' '}
                    <span className="font-semibold">
                      {TRIBUTE_TRADITION_LABELS[detectedTraditionId]}
                    </span>
                    . Did you intend to select{' '}
                    <span className="font-semibold">
                      {TRIBUTE_TRADITION_LABELS[detectedTraditionId]}
                    </span>
                    ?
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-2 border-t border-current/10">
                  <button
                    type="button"
                    onClick={() => executePublish(traditionId)}
                    className={`inline-flex items-center justify-center px-4 py-2.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${secondaryBtn}`}
                  >
                    <span>Proceed with {TRIBUTE_TRADITION_LABELS[traditionId]}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextLabel = TRIBUTE_TRADITION_LABELS[detectedTraditionId];
                      setTraditionLabel(nextLabel);
                      executePublish(detectedTraditionId);
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer ${primaryBtn}`}
                  >
                    <Check size={14} />
                    <span>Update Tradition to {TRIBUTE_TRADITION_LABELS[detectedTraditionId]}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {/* Character Limit Paste Trim Toast Pill */}
      {pasteNotice && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-full shadow-lg border text-xs font-semibold flex items-center gap-2 transition-all bg-amber-500 text-stone-900 border-amber-600/30"
        >
          <AlertCircle size={15} monochrome />
          <span>{pasteNotice}</span>
        </div>
      )}
    </div>
  );
};
