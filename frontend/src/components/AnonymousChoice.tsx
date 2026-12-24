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
      className={`mt-0.5 h-5 w-5 shrink-0 cursor-pointer ${isDark ? 'accent-[#EBB146]' : 'accent-[#B33925]'}`}
    />
    <span>
      <span className="block text-base font-semibold">Post anonymously</span>
      <span className="block text-[15px] leading-relaxed">
        Visitors see “Anonymous” instead of your name, and they cannot see your account. Our curators can still
        see which account posted it.
      </span>
    </span>
  </label>
);
