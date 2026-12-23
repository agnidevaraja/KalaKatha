import React, { useState, useRef, useEffect } from 'react';
import {
  DeepamAI,
  CloseX,
  Send,
  AstrolabeCompass,
  ArrowUpRight,
  RefreshSync,
} from './ArchivalIcons';
import {
  askKalakathaChatbot,
  getCuratorialFallbackResponse,
  ChatTurn,
} from '../services/curatorialAiService';
import { warmupLocalCuratorWorker } from '../services/localCuratorEngine';

interface KalaKathaAiWidgetProps {
  isDark: boolean;
  onNavigate: (path: string) => void;
  userId?: string | null;
  currentPath?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const INITIAL_GREETING =
  'Namaste. I am your KalāKathā AI guide. Ask me about our five living traditions (Warli, Kalamkari, Phad, Gond, Madhubani), explore community stories in the Hall of Living Perspectives, or let me guide you through the archive.';

const STARTER_CHIPS = [
  'What is KalāKathā?',
  'Explore the 5 Traditions',
  'Visit Hall of Living Perspectives',
  'Take me to Hall of Living Lineage',
  'How do I share a story?',
];

export const ROUTE_LOOKUP: Record<string, string> = {
  // Hall of Living Perspectives & Story Submission
  'hall of living perspectives': '/prayoga/perspectives',
  'hall of perspectives': '/prayoga/perspectives',
  'living perspectives': '/prayoga/perspectives',
  'perspectives': '/prayoga/perspectives',
  'community stories': '/prayoga/perspectives',
  'visit stories': '/prayoga/perspectives',
  'stories': '/prayoga/perspectives',
  'share your story': '/prayoga/perspectives/submit',
  'share a story': '/prayoga/perspectives/submit',
  'share story': '/prayoga/perspectives/submit',
  'submit story': '/prayoga/perspectives/submit',
  'submit a story': '/prayoga/perspectives/submit',
  'submit perspective': '/prayoga/perspectives/submit',
  'share reflection': '/prayoga/perspectives/submit',

  // Hall of Living Lineage
  'hall of living lineage': '/lineage',
  'living lineage': '/lineage',
  'lineage': '/lineage',
  'community gallery': '/lineage',
  'community tributes': '/lineage',
  'tributes': '/lineage',

  // Creator Studio
  'creator studio': '/lineage/submit',
  'submit artwork': '/lineage/submit',
  'submit tribute': '/lineage/submit',
  'submit a tribute': '/lineage/submit',
  'submit': '/lineage/submit',
  'create tribute': '/lineage/submit',

  // Living Traditions Map
  'living traditions map': '/',
  'traditions map': '/',
  'interactive map': '/',
  'map view': '/',
  'map': '/',
  'home': '/',

  // Traditions
  'warli tradition': '/tradition/warli',
  'explore warli tradition': '/tradition/warli',
  'explore warli': '/tradition/warli',
  'warli': '/tradition/warli',

  'kalamkari tradition': '/tradition/kalamkari',
  'explore kalamkari tradition': '/tradition/kalamkari',
  'explore kalamkari': '/tradition/kalamkari',
  'kalamkari': '/tradition/kalamkari',

  'phad tradition': '/tradition/phad',
  'explore phad tradition': '/tradition/phad',
  'explore phad': '/tradition/phad',
  'phad': '/tradition/phad',

  'gond tradition': '/tradition/gond',
  'explore gond tradition': '/tradition/gond',
  'explore gond': '/tradition/gond',
  'gond': '/tradition/gond',

  'madhubani tradition': '/tradition/madhubani',
  'explore madhubani tradition': '/tradition/madhubani',
  'explore madhubani': '/tradition/madhubani',
  'madhubani': '/tradition/madhubani',
  'mithila tradition': '/tradition/madhubani',
  'mithila': '/tradition/madhubani',

  // Parallel Canvases
  'parallel canvases': '/parallel-canvases',
  'compare parallel canvases': '/parallel-canvases',
  'parallel': '/parallel-canvases',
  'canvas comparison': '/parallel-canvases',

  // Rasāyana Studio
  'rasāyana studio': '/prayoga/rasayana',
  'rasayana studio': '/prayoga/rasayana',
  'enter rasāyana studio': '/prayoga/rasayana',
  'enter rasayana studio': '/prayoga/rasayana',
  'rasāyana': '/prayoga/rasayana',
  'rasayana': '/prayoga/rasayana',
  'material science studio': '/prayoga/rasayana',

  // Verified Archives
  'verified archives': '/archives',
  'open verified archives': '/archives',
  'curatorial archives': '/archives',
  'archives': '/archives',

  // Magazines
  'kalakatha magazines': '/magazines',
  'open kalakatha magazines': '/magazines',
  'magazines': '/magazines',
  'magazine': '/magazines',
  'complete edition': '/magazines',
  'compact version': '/magazines',
  'read complete edition': '/magazines',
  'read compact version': '/magazines',
  'read complete parchment edition': '/magazines',
  'read complete kohl edition': '/magazines',
  'read compact parchment booklet': '/magazines',
  'read compact kohl booklet': '/magazines',
  'open magazine edition': '/magazines',
};

const ALLOWED_AI_NAV_ROUTES = new Set<string>([
  '/',
  '/archives',
  '/archive',
  '/lineage',
  '/lineage/submit',
  '/parallel-canvases',
  '/parallel',
  '/prayoga/rasayana',
  '/rasayana',
  '/prayoga/perspectives',
  '/prayoga/perspectives/submit',
  '/hall-of-perspectives',
  '/hall-of-perspectives/submit',
  '/perspectives',
  '/perspectives/submit',
  '/magazines',
  '/magazine-complete-parchment-terracotta',
  '/magazine-complete-kohl-mustard',
  '/magazine-compact-parchment-terracotta',
  '/magazine-compact-kohl-mustard',
  '/tradition/warli',
  '/tradition/kalamkari',
  '/tradition/phad',
  '/tradition/gond',
  '/tradition/madhubani',
]);

function normalizeAllowedRoute(candidate: string): string | null {
  const cleanPath = candidate.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  if (cleanPath === '/parallel') return '/parallel-canvases';
  if (ALLOWED_AI_NAV_ROUTES.has(cleanPath)) return cleanPath;
  return null;
}

export function resolveInternalPath(label: string, explicitPath?: string): string | null {
  if (explicitPath) {
    const trimmed = explicitPath.trim();
    if (trimmed.startsWith('/')) {
      const allowed = normalizeAllowedRoute(trimmed);
      if (allowed) return allowed;
    }
    try {
      if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
        const url = new URL(trimmed);
        if (url.pathname) {
          const allowed = normalizeAllowedRoute(url.pathname);
          if (allowed) return allowed;
        }
      }
    } catch {
      // not a url
    }
    if (
      trimmed.startsWith('tradition/') ||
      trimmed.startsWith('lineage') ||
      trimmed.startsWith('archives') ||
      trimmed.startsWith('parallel') ||
      trimmed.startsWith('prayoga') ||
      trimmed.startsWith('magazine')
    ) {
      const allowed = normalizeAllowedRoute(`/${trimmed}`);
      if (allowed) return allowed;
    }
  }

  const clean = label.trim().toLowerCase().replace(/[*_`]/g, '');
  if (ROUTE_LOOKUP[clean]) return ROUTE_LOOKUP[clean];

  for (const [key, route] of Object.entries(ROUTE_LOOKUP)) {
    if (clean.includes(key)) return route;
  }
  return null;
}

export function getAssistantMessageActions(text: string): { label: string; route: string }[] {
  const lower = text.toLowerCase();
  const actions: { label: string; route: string }[] = [];

  if (lower.includes('warli')) {
    actions.push({ label: 'Explore Warli', route: '/tradition/warli' });
  }
  if (lower.includes('kalamkari')) {
    actions.push({ label: 'Explore Kalamkari', route: '/tradition/kalamkari' });
  }
  if (lower.includes('phad')) {
    actions.push({ label: 'Explore Phad', route: '/tradition/phad' });
  }
  if (lower.includes('gond')) {
    actions.push({ label: 'Explore Gond', route: '/tradition/gond' });
  }
  if (lower.includes('madhubani') || lower.includes('mithila')) {
    actions.push({ label: 'Explore Madhubani', route: '/tradition/madhubani' });
  }
  if (
    lower.includes('perspective') ||
    lower.includes('story') ||
    lower.includes('stories') ||
    lower.includes('reflection')
  ) {
    actions.push({ label: 'Hall of Perspectives', route: '/prayoga/perspectives' });
    if (lower.includes('share') || lower.includes('submit') || lower.includes('write')) {
      actions.push({ label: 'Share Your Story', route: '/prayoga/perspectives/submit' });
    }
  }
  if (
    lower.includes('lineage') ||
    lower.includes('community') ||
    lower.includes('tribute') ||
    lower.includes('exhibit') ||
    lower.includes('gallery')
  ) {
    actions.push({ label: 'Hall of Lineage', route: '/lineage' });
  }
  if (
    lower.includes('submit') ||
    lower.includes('upload') ||
    lower.includes('creator') ||
    lower.includes('contribute')
  ) {
    actions.push({ label: 'Submit Artwork', route: '/lineage/submit' });
  }
  if (
    lower.includes('rasayana') ||
    lower.includes('pigment') ||
    lower.includes('binder') ||
    lower.includes('chemistry') ||
    lower.includes('mineral')
  ) {
    actions.push({ label: 'Rasāyana Studio', route: '/prayoga/rasayana' });
  }
  if (lower.includes('parallel') || lower.includes('compare') || lower.includes('matrix')) {
    actions.push({ label: 'Parallel Canvases', route: '/parallel-canvases' });
  }
  if (lower.includes('archive') || lower.includes('gi registry') || lower.includes('cooperative')) {
    actions.push({ label: 'Verified Archives', route: '/archives' });
  }
  if (lower.includes('magazine') || lower.includes('booklet') || lower.includes('pdf')) {
    actions.push({ label: 'KalāKathā Magazines', route: '/magazines' });
  }

  if (actions.length === 0) {
    actions.push(
      { label: 'Living Traditions Map', route: '/' },
      { label: 'Hall of Perspectives', route: '/prayoga/perspectives' },
      { label: 'Hall of Living Lineage', route: '/lineage' }
    );
  }

  const seen = new Set<string>();
  return actions.filter((a) => {
    if (seen.has(a.route)) return false;
    seen.add(a.route);
    return true;
  }).slice(0, 3);
}

export const KalaKathaAiWidget: React.FC<KalaKathaAiWidgetProps> = ({
  isDark,
  onNavigate,
  userId,
  currentPath,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'greeting-0',
      role: 'assistant',
      text: INITIAL_GREETING,
    },
  ]);
  const [input, setInput] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const focusTimerRef = useRef<number | null>(null);

  // Silently warm up neural Web Worker + Int8 embeddings on browser idle (non-blocking)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(() => warmupLocalCuratorWorker(), { timeout: 2500 });
      return () => {
        win.cancelIdleCallback?.(idleId);
      };
    }
    const timerId = window.setTimeout(() => warmupLocalCuratorWorker(), 1200);
    return () => {
      window.clearTimeout(timerId);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      warmupLocalCuratorWorker();
    }
  }, [isOpen]);

  // Persistent session identifier per browsing session
  const [sessionId] = useState<string>(() => {
    try {
      const stored = sessionStorage.getItem('kalakatha_chat_session_id');
      if (stored) return stored;
      const created = `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      sessionStorage.setItem('kalakatha_chat_session_id', created);
      return created;
    } catch {
      return `session_${Date.now()}`;
    }
  });

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      if (focusTimerRef.current !== null) window.clearTimeout(focusTimerRef.current);
      focusTimerRef.current = window.setTimeout(() => {
        inputRef.current?.focus();
        focusTimerRef.current = null;
      }, 150);
    }
    return () => {
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
        focusTimerRef.current = null;
      }
    };
  }, [isOpen, messages, isTyping]);

  const handleSend = async (promptText?: string) => {
    const query = (promptText ?? input).trim();
    if (!query || isTyping) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: query,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!promptText) setInput('');
    setIsTyping(true);

    try {
      const historyTurns: ChatTurn[] = nextMessages.map((m) => ({
        role: m.role,
        text: m.text,
      }));
      const reply = await askKalakathaChatbot(
        sessionId,
        userId || 'anonymous',
        query,
        historyTurns,
        currentPath
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          text: reply,
        },
      ]);
    } catch (err: unknown) {
      console.warn('[KalaKathaAI] Chatbot request error, using curatorial fallback:', err);
      // Fallback message providing rich contextual heritage guidance
      const fallbackResponse = getCuratorialFallbackResponse(query);
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-fallback-${Date.now()}`,
          role: 'assistant',
          text: fallbackResponse,
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  /**
   * Parses inline Markdown formatting: **bold**, *italics*, and [Label](/route) navigation pills.
   */
  const parseInlineMarkdown = (inlineText: string, keyPrefix: string): React.ReactNode[] => {
    const tokenRegex = /(\[([^\]]+)\](?:\(([^)]+)\))?)|(\*\*([^*]+)\*\*)|(\*([^*]+)\*)/g;
    const elements: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = tokenRegex.exec(inlineText)) !== null) {
      if (match.index > lastIndex) {
        elements.push(inlineText.slice(lastIndex, match.index));
      }

      if (match[1]) {
        // Nav link or bracket
        const label = match[2];
        const explicitUrl = match[3];
        const targetRoute = resolveInternalPath(label, explicitUrl);

        if (targetRoute) {
          elements.push(
            <button
              key={`${keyPrefix}-nav-${match.index}`}
              type="button"
              onClick={() => onNavigate(targetRoute)}
              className={`inline-flex items-center gap-1 mx-0.5 px-2 py-0.5 rounded-md border text-[11px] font-semibold tracking-wide transition-colors cursor-pointer align-baseline ${
                isDark
                  ? 'bg-[#EBB146]/15 border-[#EBB146]/40 text-[#EBB146] hover:bg-[#EBB146]/25'
                  : 'bg-[#B33925]/10 border-[#B33925]/30 text-[#B33925] hover:bg-[#B33925]/20'
              }`}
            >
              <AstrolabeCompass size={11} className="shrink-0" />
              <span>{label}</span>
              <ArrowUpRight size={11} className="shrink-0" />
            </button>
          );
        } else {
          elements.push(`[${label}]`);
        }
      } else if (match[4]) {
        // Bold
        elements.push(
          <strong
            key={`${keyPrefix}-b-${match.index}`}
            className={`font-semibold ${isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'}`}
          >
            {match[5]}
          </strong>
        );
      } else if (match[6]) {
        // Italic
        elements.push(
          <em
            key={`${keyPrefix}-i-${match.index}`}
            className={`italic ${isDark ? 'text-[#EDE5D8]' : 'text-[#181513]'}`}
          >
            {match[7]}
          </em>
        );
      }

      lastIndex = tokenRegex.lastIndex;
    }

    if (lastIndex < inlineText.length) {
      elements.push(inlineText.slice(lastIndex));
    }

    return elements;
  };

  /**
   * Renders full message markdown including paragraphs, bullet lists, ordered lists, bold, italics, and navigation buttons.
   */
  const renderFormattedContent = (text: string) => {
    const lines = text.split('\n');
    const nodes: React.ReactNode[] = [];
    let currentList: { type: 'ul' | 'ol'; items: string[] } | null = null;

    const flushList = (idx: number) => {
      if (!currentList) return;
      if (currentList.type === 'ul') {
        nodes.push(
          <ul key={`ul-${idx}`} className="list-disc pl-4 space-y-1 my-1.5">
            {currentList.items.map((item, itemIdx) => (
              <li key={`li-${idx}-${itemIdx}`} className={`leading-relaxed text-sm ${isDark ? 'text-[#EDE5D8]' : 'text-[#181513]'}`}>
                {parseInlineMarkdown(item, `ul-${idx}-${itemIdx}`)}
              </li>
            ))}
          </ul>
        );
      } else {
        nodes.push(
          <ol key={`ol-${idx}`} className="list-decimal pl-4 space-y-1 my-1.5">
            {currentList.items.map((item, itemIdx) => (
              <li key={`oli-${idx}-${itemIdx}`} className={`leading-relaxed text-sm ${isDark ? 'text-[#EDE5D8]' : 'text-[#181513]'}`}>
                {parseInlineMarkdown(item, `ol-${idx}-${itemIdx}`)}
              </li>
            ))}
          </ol>
        );
      }
      currentList = null;
    };

    lines.forEach((line, lineIdx) => {
      const trimmed = line.trim();

      if (!trimmed) {
        flushList(lineIdx);
        return;
      }

      const bulletMatch = line.match(/^(\s*)[-*]\s+(.*)$/);
      const orderedMatch = line.match(/^(\s*)\d+\.\s+(.*)$/);

      if (bulletMatch) {
        if (currentList && currentList.type !== 'ul') {
          flushList(lineIdx);
        }
        if (!currentList) {
          currentList = { type: 'ul', items: [] };
        }
        currentList.items.push(bulletMatch[2]);
      } else if (orderedMatch) {
        if (currentList && currentList.type !== 'ol') {
          flushList(lineIdx);
        }
        if (!currentList) {
          currentList = { type: 'ol', items: [] };
        }
        currentList.items.push(orderedMatch[2]);
      } else {
        flushList(lineIdx);
        nodes.push(
          <p key={`p-${lineIdx}`} className={`mb-2 last:mb-0 leading-relaxed text-sm ${isDark ? 'text-[#EDE5D8]' : 'text-[#181513]'}`}>
            {parseInlineMarkdown(trimmed, `p-${lineIdx}`)}
          </p>
        );
      }
    });

    flushList(lines.length);

    return nodes;
  };

  const primaryBtn = isDark
    ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#F2BE5E]'
    : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#C9422D]';

  return (
    <div className="fixed bottom-3 sm:bottom-5 right-3 sm:right-5 z-50 flex flex-col items-end">
      {/* Expandable Chat Panel / Drawer */}
      {isOpen && (
        <aside
          role="dialog"
          aria-label="KalāKathā AI Curatorial Guide & Portal Navigator"
          className={`fixed right-3 sm:right-4 bottom-18 sm:bottom-20 sm:static sm:inset-auto sm:mb-3 w-[92vw] sm:w-full max-w-md max-h-[78vh] sm:h-135 rounded-2xl border shadow-2xl flex flex-col overflow-hidden max-w-full overflow-x-hidden transition-all duration-200 ${
            isDark
              ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]'
              : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
          }`}
        >
          {/* Header */}
          <div
            className={`px-5 py-4 border-b flex items-center justify-between gap-3 ${
              isDark ? 'bg-[#141210] border-[#2C2621]' : 'bg-[#F4EFE5] border-[#E0D7C7]'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center border shrink-0 ${
                  isDark
                    ? 'bg-[#EBB146]/15 border-[#EBB146]/40 text-[#EBB146]'
                    : 'bg-[#B33925]/10 border-[#B33925]/30 text-[#B33925]'
                }`}
              >
                <DeepamAI size={17} />
              </div>
              <div className="min-w-0">
                <h2 className="font-serif text-lg font-normal leading-tight truncate">
                  KalāKathā AI
                </h2>
                <p className="text-[11px] uppercase tracking-wider font-mono opacity-65 truncate">
                  Curatorial Guide &amp; Portal Navigator
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Minimize KalāKathā AI chat"
              title="Close"
              className="w-8 h-8 rounded-full flex items-center justify-center text-current/60 hover:text-current hover:bg-current/10 transition-colors cursor-pointer shrink-0"
            >
              <CloseX size={17} />
            </button>
          </div>

          {/* Chat Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              return (
                <div key={msg.id} className="space-y-3">
                  <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed break-words ${
                        isUser
                          ? isDark
                            ? 'bg-[#2C2621] text-[#FAF6EE] border border-[#3E352F] rounded-br-xs whitespace-pre-wrap'
                            : 'bg-[#26221E] text-[#FAF6EE] rounded-br-xs shadow-xs whitespace-pre-wrap'
                          : isDark
                          ? 'bg-[#141210] border border-[#2C2621] text-[#EDE5D8] rounded-bl-xs'
                          : 'bg-[#F4EFE5] border border-[#E2DACD] text-[#181513] rounded-bl-xs shadow-xs'
                      }`}
                    >
                      {!isUser && (
                        <span
                          className={`block text-[10px] font-mono uppercase tracking-widest font-bold mb-1.5 ${
                            isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                          }`}
                        >
                          KalāKathā AI
                        </span>
                      )}
                      <div>{isUser ? msg.text : renderFormattedContent(msg.text)}</div>
                    </div>
                  </div>

                  {/* Contextual navigation action clickables for EVERY assistant message */}
                  {!isUser && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {/* For greeting, also show starter conversational prompts */}
                      {idx === 0 &&
                        STARTER_CHIPS.map((chip) => (
                          <button
                            key={chip}
                            type="button"
                            disabled={isTyping}
                            onClick={() => handleSend(chip)}
                            className={`px-3 py-1.5 rounded-full border text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                              isDark
                                ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8]/90 hover:border-[#EBB146]/50 hover:text-[#EBB146]'
                                : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]/85 hover:border-[#B33925]/40 hover:text-[#B33925]'
                            }`}
                          >
                            {chip}
                          </button>
                        ))}

                      {/* Always show direct page navigation clickables */}
                      {getAssistantMessageActions(msg.text).map((action) => (
                        <button
                          key={`${msg.id}-${action.route}`}
                          type="button"
                          onClick={() => onNavigate(action.route)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-medium transition-colors cursor-pointer shadow-xs ${
                            isDark
                              ? 'bg-[#141210] border-[#EBB146]/40 text-[#EBB146] hover:bg-[#EBB146]/20'
                              : 'bg-[#FAF6EE] border-[#B33925]/35 text-[#B33925] hover:bg-[#B33925]/15'
                          }`}
                        >
                          <AstrolabeCompass size={11} className="shrink-0" />
                          <span>{action.label}</span>
                          <ArrowUpRight size={11} className="shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {isTyping && (
              <div className="flex justify-start">
                <div
                  className={`rounded-2xl rounded-bl-xs px-4 py-3 border text-xs inline-flex items-center gap-2 ${
                    isDark
                      ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8]/80'
                      : 'bg-[#F4EFE5] border-[#E2DACD] text-[#181513]/80'
                  }`}
                >
                  <RefreshSync
                    size={13}
                    className={`animate-spin ${isDark ? 'text-[#EBB146]' : 'text-[#B33925]'}`}
                  />
                  <span>Consulting archive...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className={`p-3 border-t flex items-center gap-2 ${
              isDark ? 'bg-[#141210] border-[#2C2621]' : 'bg-[#F4EFE5] border-[#E0D7C7]'
            }`}
          >
            <input
              ref={inputRef}
              type="text"
              maxLength={500}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about art traditions or navigation..."
              aria-label="Ask KalāKathā AI"
              className={`flex-1 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm outline-none transition-colors ${
                isDark
                  ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8] placeholder:text-[#EDE5D8]/40 focus:border-[#EBB146]'
                  : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513] placeholder:text-[#181513]/45 focus:border-[#B33925]'
              }`}
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label="Send message"
              className={`shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${primaryBtn}`}
            >
              <span>Send</span>
              <Send size={13} monochrome={!isDark} />
            </button>
          </form>
        </aside>
      )}

      {/* Floating Action Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Ask KalāKathā AI"
        title="Ask KalāKathā AI"
        className={`group relative inline-flex items-center gap-2.5 px-4 py-3 rounded-full border shadow-xl transition-all duration-200 cursor-pointer hover:scale-[1.03] ${
          isDark
            ? 'bg-[#181614] border-[#EBB146]/50 text-[#EBB146] hover:bg-[#221F1C]'
            : 'bg-[#B33925] border-[#B33925] text-[#FAF6EE] hover:bg-[#9E311F]'
        }`}
      >
        <DeepamAI size={18} monochrome={!isDark} className="shrink-0" />
        <span className="text-xs font-bold uppercase tracking-wider pr-0.5">
          Ask KalāKathā AI
        </span>
      </button>
    </div>
  );
};

