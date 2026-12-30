import React, { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, CloseX } from '../ArchivalIcons';
import { Notice } from '../FormParts';
import { card, dangerButton, field, headingText, iconButton, quietButton } from '../../lib/ui';
import { whySaveFailed } from '../../lib/saveError';
import { useSettings } from '../../context/SettingsContext';
import type { LiveList } from './adminData';

/** Small building blocks that every part of the admin portal uses. */

export const muted = (isDark: boolean): string => (isDark ? 'text-moon/80' : 'text-ink/75');
export const divider = (isDark: boolean): string => (isDark ? 'border-night-line divide-night-line' : 'border-line divide-line');
export const textLink = 'min-h-11 font-semibold underline underline-offset-4 cursor-pointer disabled:opacity-60';

export const Panel: React.FC<{
  isDark: boolean;
  title: string;
  text?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}> = ({ isDark, title, text, actions, children }) => (
  <section className={`${card(isDark)} p-5 sm:p-7`}>
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <h2 className={`text-2xl leading-snug ${headingText(isDark)}`}>{title}</h2>
        {text && <p className={`mt-1 max-w-[46em] leading-relaxed ${muted(isDark)}`}>{text}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
    {children && <div className="mt-5">{children}</div>}
  </section>
);

/** Loading, error, empty, or the list itself with a button for more. */
export function ListState<T>({
  isDark,
  data,
  empty,
  onMore,
  children,
}: {
  isDark: boolean;
  data: LiveList<T>;
  empty: string;
  onMore?: () => void;
  children: React.ReactNode;
}) {
  if (data.error) {
    return (
      <Notice isDark={isDark} tone="problem">
        {data.error}
      </Notice>
    );
  }
  if (data.isLoading && data.items.length === 0) return <p role="status">Loading…</p>;
  if (data.items.length === 0) return <p className={muted(isDark)}>{empty}</p>;
  return (
    <>
      {children}
      {data.isFull && onMore && (
        <button type="button" onClick={onMore} disabled={data.isLoading} className={`mt-5 ${quietButton(isDark)}`}>
          {data.isLoading ? 'Loading…' : 'Show more'}
        </button>
      )}
    </>
  );
}

/** One number with a short explanation. */
export const Figure: React.FC<{ isDark: boolean; value: React.ReactNode; label: string; note?: string }> = ({
  isDark,
  value,
  label,
  note,
}) => (
  <span className={`block min-w-0 rounded-xl p-4 ${isDark ? 'bg-night-raised' : 'bg-mist'}`}>
    <span className={`block text-3xl font-semibold ${headingText(isDark)}`}>{value}</span>
    <span className="block mt-1 leading-snug">{label}</span>
    {note && <span className={`block text-[15px] leading-snug ${muted(isDark)}`}>{note}</span>}
  </span>
);

export const figureGrid = 'grid grid-cols-2 lg:grid-cols-4 gap-3';

export interface BarRow {
  key: string;
  label: string;
  value: number;
  /** What is written behind the bar. The number itself when it is missing. */
  shown?: string;
}

/** A list of bars in one colour, longest possible bar = `max`. The number is always written next to it. */
export const Bars: React.FC<{ isDark: boolean; rows: BarRow[]; max?: number }> = ({ isDark, rows, max }) => {
  const longest = max ?? Math.max(1, ...rows.map((row) => row.value));
  return (
    <ul className="list-none p-0 space-y-3">
      {rows.map((row) => (
        <li key={row.key} title={`${row.label}: ${row.shown ?? row.value}`}>
          <div className="flex items-baseline justify-between gap-4">
            <span className="min-w-0 break-words">{row.label}</span>
            <span className="shrink-0 font-semibold tabular-nums">{row.shown ?? row.value.toLocaleString('en-IN')}</span>
          </div>
          <span className={`mt-1 block h-2 rounded-r ${isDark ? 'bg-night-line' : 'bg-mist-deep'}`}>
            <span
              className={`block h-full rounded-r ${isDark ? 'bg-marigold' : 'bg-madder'}`}
              style={{ width: `${Math.min(100, (row.value / longest) * 100)}%` }}
            />
          </span>
        </li>
      ))}
    </ul>
  );
};

export const Switch: React.FC<{
  isDark: boolean;
  label: string;
  text: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}> = ({ isDark, label, text, checked, disabled, onChange }) => {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-5 py-4">
      <div className="min-w-0">
        <p id={`${id}-label`} className="font-semibold">
          {label}
        </p>
        <p id={`${id}-text`} className={`leading-relaxed ${muted(isDark)}`}>
          {text}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-text`}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className="shrink-0 min-h-11 flex items-center gap-2 cursor-pointer disabled:opacity-60"
      >
        <span className="w-8 text-right font-semibold">{checked ? 'On' : 'Off'}</span>
        <span
          className={`relative w-13 h-7 rounded-full transition-colors ${
            checked ? (isDark ? 'bg-marigold' : 'bg-madder') : isDark ? 'bg-[#5C5148]' : 'bg-[#8A7F71]'
          }`}
        >
          <span
            className={`absolute top-1 left-1 w-5 h-5 rounded-full transition-transform ${
              checked ? 'translate-x-6' : ''
            } ${isDark ? 'bg-night' : 'bg-white'}`}
          />
        </span>
      </button>
    </div>
  );
};

export interface ExportChoice {
  label: string;
  run: () => Promise<void> | void;
}

/** "Export" with the formats to choose from. */
export const ExportMenu: React.FC<{
  isDark: boolean;
  label?: string;
  choices: ExportChoice[];
  onResult: (message: string) => void;
}> = ({ isDark, label = 'Export', choices, onResult }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isWorking, setIsWorking] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !boxRef.current?.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    window.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      window.removeEventListener('keydown', close);
    };
  }, [isOpen]);

  const start = async (choice: ExportChoice) => {
    setIsOpen(false);
    setIsWorking(true);
    try {
      await choice.run();
      onResult(`${choice.label}: ready.`);
    } catch (err) {
      console.error('[Admin] Export failed:', err);
      onResult('The export did not work. Check your connection and try again.');
    } finally {
      setIsWorking(false);
    }
  };

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        disabled={isWorking}
        onClick={() => setIsOpen(!isOpen)}
        className={quietButton(isDark)}
      >
        <span>{isWorking ? 'Preparing…' : label}</span>
        <ChevronDown size={16} monochrome />
      </button>
      {isOpen && (
        <div
          role="menu"
          className={`absolute left-0 sm:left-auto sm:right-0 z-30 mt-2 w-64 max-w-[80vw] rounded-xl border p-1.5 shadow-xl ${
            isDark ? 'bg-night-raised border-night-line' : 'bg-paper-card border-line'
          }`}
        >
          {choices.map((choice) => (
            <button
              key={choice.label}
              type="button"
              role="menuitem"
              onClick={() => void start(choice)}
              className={`w-full min-h-11 px-3 text-left rounded-lg cursor-pointer ${
                isDark ? 'hover:bg-night-line' : 'hover:bg-mist-deep'
              }`}
            >
              {choice.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/** A window on top of the page. It scrolls inside, closes with Escape, and gives the focus back. */
export const Dialog: React.FC<{
  isDark: boolean;
  title: string;
  isBusy?: boolean;
  isWide?: boolean;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ isDark, title, isBusy = false, isWide = false, onClose, children }) => {
  const titleId = useId();
  const boxRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    boxRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
      before?.focus?.();
    };
  }, []);

  const { preventModalBackdropClose } = useSettings();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBusy && !preventModalBackdropClose) {
        closeRef.current();
        return;
      }
      if (e.key === 'Tab' && boxRef.current) {
        const focusable = Array.from(
          boxRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isBusy, preventModalBackdropClose]);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-ink/80">
      <div
        ref={boxRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`w-full ${isWide ? 'max-w-4xl' : 'max-w-xl'} max-h-[92vh] overflow-y-auto rounded-2xl p-5 sm:p-8 outline-none ${
          isDark ? 'bg-night-card text-moon border border-night-line' : 'bg-paper-card text-ink'
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className={`min-w-0 break-words text-3xl ${headingText(isDark)}`}>
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            aria-label="Close"
            className={`${iconButton(isDark)} -mt-1 -mr-2 disabled:opacity-60`}
          >
            <CloseX size={24} monochrome />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
};

/** Asks before something is deleted. With `word`, that word has to be typed first. */
export const ConfirmDialog: React.FC<{
  isDark: boolean;
  title: string;
  text: React.ReactNode;
  button: string;
  word?: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
  children?: React.ReactNode;
}> = ({ isDark, title, text, button, word, onConfirm, onClose, children }) => {
  const id = useId();
  const [typed, setTyped] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const mayConfirm = !isBusy && (!word || typed.trim() === word);

  const confirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mayConfirm) return;
    setIsBusy(true);
    setError('');
    try {
      await onConfirm();
    } catch (err) {
      console.error('[Admin] The action failed:', err);
      setError(`That did not work. ${whySaveFailed(err)}`);
      setIsBusy(false);
    }
  };

  return (
    <Dialog isDark={isDark} title={title} isBusy={isBusy} onClose={onClose}>
      <form onSubmit={confirm} className="space-y-5">
        <div className="leading-relaxed">{text}</div>
        {children}
        {word && (
          <div>
            <label htmlFor={id} className="block mb-2">
              Type <strong>{word}</strong> to go on
            </label>
            <input
              id={id}
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoComplete="off"
              disabled={isBusy}
              className={field(isDark)}
            />
          </div>
        )}
        {error && (
          <Notice isDark={isDark} tone="problem">
            {error}
          </Notice>
        )}
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={!mayConfirm} className={dangerButton}>
            {isBusy ? 'Working…' : button}
          </button>
          <button type="button" onClick={onClose} disabled={isBusy} className={quietButton(isDark)}>
            Cancel
          </button>
        </div>
      </form>
    </Dialog>
  );
};

/** What every section gets from the portal. */
export interface SectionProps {
  isDark: boolean;
  say: (message: string) => void;
}
