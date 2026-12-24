import React from 'react';
import { primaryButton, quietButton } from '../lib/ui';

/** Colour of an error message under a field. */
export const errorText = (isDark: boolean): string =>
  `mt-2 font-semibold ${isDark ? 'text-coral' : 'text-madder'}`;

export const FieldLabel: React.FC<{
  htmlFor: string;
  children: React.ReactNode;
  hint?: React.ReactNode;
}> = ({ htmlFor, children, hint }) => (
  <label htmlFor={htmlFor} className="block mb-2">
    <span className="block text-base font-semibold">{children}</span>
    {hint && <span className="block text-base">{hint}</span>}
  </label>
);

export const FieldError: React.FC<{ isDark: boolean; id?: string; message?: string | false }> = ({
  isDark,
  id,
  message,
}) =>
  message ? (
    <p id={id} className={errorText(isDark)}>
      {message}
    </p>
  ) : null;

/** A message box above or below a form. */
export const Notice: React.FC<{
  isDark: boolean;
  tone?: 'problem' | 'done' | 'info';
  onDismiss?: () => void;
  children: React.ReactNode;
}> = ({ isDark, tone = 'info', onDismiss, children }) => {
  const colour =
    tone === 'problem'
      ? 'bg-madder text-paper'
      : tone === 'done'
        ? 'bg-leaf text-paper'
        : isDark
          ? 'bg-night-raised text-moon'
          : 'bg-mist-deep text-ink';
  return (
    <div
      role={tone === 'problem' ? 'alert' : 'status'}
      className={`rounded-xl p-5 text-base flex flex-wrap items-start justify-between gap-x-6 gap-y-2 ${colour}`}
    >
      <div className="min-w-0 flex-1">{children}</div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="font-semibold underline underline-offset-4 cursor-pointer"
        >
          Close
        </button>
      )}
    </div>
  );
};

interface AiSuggestionProps {
  isDark: boolean;
  original: string;
  suggestion: string;
  onKeep: () => void;
  onUse: () => void;
}

/** Shows what the person wrote next to what the AI suggests. Nothing changes until they choose. */
export const AiSuggestion: React.FC<AiSuggestionProps> = ({
  isDark,
  original,
  suggestion,
  onKeep,
  onUse,
}) => (
  <div className={`mt-4 p-5 rounded-2xl overflow-hidden ${isDark ? 'bg-night-raised' : 'bg-mist-deep'}`}>
    <div className="grid md:grid-cols-2 gap-6">
      <div className="min-w-0">
        <h3 className="text-base font-semibold mb-1">Original Draft</h3>
        <p className="whitespace-pre-wrap break-words">{original}</p>
      </div>
      <div className="min-w-0">
        <h3 className="text-base font-semibold mb-1">KalāKathā AI Suggestion</h3>
        <p className="whitespace-pre-wrap break-words">{suggestion}</p>
      </div>
    </div>
    <div className="mt-5 flex flex-wrap gap-3">
      <button type="button" onClick={onKeep} className={quietButton(isDark)}>
        Keep Original
      </button>
      <button type="button" onClick={onUse} className={primaryButton(isDark)}>
        Accept Changes
      </button>
    </div>
  </div>
);
