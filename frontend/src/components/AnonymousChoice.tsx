import React from 'react';

interface AnonymousChoiceProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  isDark: boolean;
}

/** "Post without my name" checkbox shared by both Hall submission forms. */
export const AnonymousChoice: React.FC<AnonymousChoiceProps> = ({ id, checked, onChange, isDark }) => (
  <label htmlFor={id} className="flex items-start gap-3 cursor-pointer">
    <input
      id={id}
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className={`mt-0.5 h-6 w-6 shrink-0 cursor-pointer ${isDark ? 'accent-marigold' : 'accent-ink'}`}
    />
    <span>
      <span className="block text-lg font-bold">Post anonymously</span>
      <span className="block text-base">
        Visitors will see “Anonymous” and not your name. The people who run the site can still see
        which account posted it.
      </span>
    </span>
  </label>
);
