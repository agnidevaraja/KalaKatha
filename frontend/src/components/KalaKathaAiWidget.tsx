import React, { useState, useRef, useEffect } from 'react';
import { CloseX, Send } from './ArchivalIcons';
import { field, iconButton, primaryButton } from '../lib/ui';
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
  'Namaste! Ask me anything about Warli, Kalamkari, Phad, Gond or Madhubani, or how to use this site. I am an AI, so I can be wrong. Check anything important somewhere else too.';

const STARTER_CHIPS = [
  'What is KalāKathā?',
  'How is Kalamkari made?',
  'What does the Warli spiral mean?',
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
    actions.push({ label: 'Warli', route: '/tradition/warli' });
  }
  if (lower.includes('kalamkari')) {
    actions.push({ label: 'Kalamkari', route: '/tradition/kalamkari' });
  }
  if (lower.includes('phad')) {
    actions.push({ label: 'Phad', route: '/tradition/phad' });
  }
  if (lower.includes('gond')) {
    actions.push({ label: 'Gond', route: '/tradition/gond' });
  }
  if (lower.includes('madhubani') || lower.includes('mithila')) {
    actions.push({ label: 'Madhubani', route: '/tradition/madhubani' });
  }
  if (
    lower.includes('perspective') ||
    lower.includes('story') ||
    lower.includes('stories') ||
    lower.includes('reflection')
  ) {
    actions.push({ label: 'Hall of Living Perspectives', route: '/prayoga/perspectives' });
    if (lower.includes('share') || lower.includes('submit') || lower.includes('write')) {
      actions.push({ label: 'Tell a story', route: '/prayoga/perspectives/submit' });
    }
  }
  if (
    lower.includes('lineage') ||
    lower.includes('community') ||
    lower.includes('tribute') ||
    lower.includes('exhibit') ||
    lower.includes('gallery')
  ) {
    actions.push({ label: 'Hall of Living Lineage', route: '/lineage' });
  }
  if (
    lower.includes('submit') ||
    lower.includes('upload') ||
    lower.includes('creator') ||
    lower.includes('contribute')
  ) {
    actions.push({ label: 'Share an artwork', route: '/lineage/submit' });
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
    actions.push({ label: 'Magazine', route: '/magazines' });
  }

  if (actions.length === 0) {
    actions.push(
      { label: 'Home page', route: '/' },
      { label: 'Hall of Living Perspectives', route: '/prayoga/perspectives' },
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
              className="font-semibold underline underline-offset-4 decoration-2 cursor-pointer"
            >
              {label}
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
            className="font-bold"
          >
            {match[5]}
          </strong>
        );
      } else if (match[6]) {
        // Italic
        elements.push(
          <em key={`${keyPrefix}-i-${match.index}`}>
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
              <li key={`li-${idx}-${itemIdx}`}>
                {parseInlineMarkdown(item, `ul-${idx}-${itemIdx}`)}
              </li>
            ))}
          </ul>
        );
      } else {
        nodes.push(
          <ol key={`ol-${idx}`} className="list-decimal pl-4 space-y-1 my-1.5">
            {currentList.items.map((item, itemIdx) => (
              <li key={`oli-${idx}-${itemIdx}`}>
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
          <p key={`p-${lineIdx}`} className="mb-2 last:mb-0">
            {parseInlineMarkdown(trimmed, `p-${lineIdx}`)}
          </p>
        );
      }
    });

    flushList(lines.length);

    return nodes;
  };

  return (
    <div className="fixed bottom-0 right-0 z-40">
      {isOpen ? (
        <aside
          role="dialog"
          aria-label="Ask the KalāKathā AI"
          className={`w-screen sm:w-[27rem] h-[min(82dvh,38rem)] flex flex-col text-[17px] ${
            isDark ? 'bg-night-card text-moon' : 'bg-mist text-ink'
          }`}
        >
          <div
            className={`pl-5 pr-2 py-2 flex items-center justify-between gap-3 ${
              isDark ? 'bg-night-line' : 'bg-sun'
            }`}
          >
            <h2 className="text-2xl">Ask the AI</h2>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close the AI chat"
              className={`${iconButton(isDark)} ${isDark ? '' : 'hover:bg-marigold!'}`}
            >
              <CloseX size={24} monochrome />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-5" aria-live="polite">
            {messages.map((msg, idx) => {
              if (msg.role === 'user') {
                return (
                  <p
                    key={msg.id}
                    className={`ml-10 w-fit max-w-full justify-self-end px-4 py-3 break-words whitespace-pre-wrap ${
                      isDark ? 'bg-marigold text-night' : 'bg-ink text-paper'
                    }`}
                  >
                    {msg.text}
                  </p>
                );
              }
              return (
                <div key={msg.id} className="break-words">
                  {renderFormattedContent(msg.text)}
                  <div className="mt-2 flex flex-wrap gap-2">
                    {idx === 0
                      ? STARTER_CHIPS.map((chip) => (
                          <button
                            key={chip}
                            type="button"
                            disabled={isTyping}
                            onClick={() => handleSend(chip)}
                            className={`min-h-11 px-3 py-1.5 text-left font-semibold leading-tight cursor-pointer disabled:opacity-60 ${
                              isDark
                                ? 'bg-night-raised hover:bg-night-line'
                                : 'bg-paper hover:bg-mist-deep'
                            }`}
                          >
                            {chip}
                          </button>
                        ))
                      : getAssistantMessageActions(msg.text).map((action) => (
                          <button
                            key={`${msg.id}-${action.route}`}
                            type="button"
                            onClick={() => onNavigate(action.route)}
                            className={`min-h-11 px-3 py-1.5 text-left font-semibold leading-tight cursor-pointer ${
                              isDark
                                ? 'bg-night-raised hover:bg-night-line'
                                : 'bg-paper hover:bg-mist-deep'
                            }`}
                          >
                            {action.label}
                          </button>
                        ))}
                  </div>
                </div>
              );
            })}
            {isTyping && <p>Thinking about it</p>}
            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 flex gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              maxLength={500}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a question"
              aria-label="Your question"
              className={`${field(isDark)} min-w-0`}
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label="Send"
              className={`${primaryButton(isDark)} shrink-0`}
            >
              <Send size={20} monochrome />
            </button>
          </form>
        </aside>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Ask the KalāKathā AI"
          className={`h-12 px-4 text-[17px] font-bold cursor-pointer ${
            isDark ? 'bg-night-line text-moon hover:bg-marigold hover:text-night' : 'bg-sun text-ink hover:bg-marigold'
          }`}
        >
          Ask AI
        </button>
      )}
    </div>
  );
};
