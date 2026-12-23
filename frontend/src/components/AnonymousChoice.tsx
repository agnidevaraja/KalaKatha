import React from 'react';

interface AnonymousChoiceProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  isDark: boolean;
}

/** "Post anonymously" checkbox shared by both Hall submission forms. */
export const AnonymousChoice: React.FC<AnonymousChoiceProps> = ({ id, checked, onChange, isDark }) => (
  <label
    htmlFor={id}
    className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer ${
      isDark ? 'bg-[#141210] border-[#2C2621]' : 'bg-[#F4EFE5] border-[#E0D7C7]'
    }`}
  >
    <input
      id={id}
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className={`mt-0.5 h-4 w-4 shrink-0 cursor-pointer ${isDark ? 'accent-[#EBB146]' : 'accent-[#B33925]'}`}
    />
    <span className="space-y-0.5">
      <span className="block text-sm font-semibold">Post anonymously</span>
      <span className="block text-xs opacity-75 leading-relaxed">
        Your name is replaced with &ldquo;Anonymous&rdquo; and your account is hidden from visitors. Curators can
        still see which account posted it.
      </span>
    </span>
  </label>
);
