import React, { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Check } from './ArchivalIcons';

interface CustomSelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  isDark?: boolean;
  invalid?: boolean;
  ariaLabelledBy?: string;
}

/**
 * Dropdown for the admin pages, with its own option panel.
 * Supports mouse, keyboard (Arrow keys, Home/End, Enter/Space, Escape, Tab)
 * and click-outside dismissal.
 */
export const CustomSelect: React.FC<CustomSelectProps> = ({
  id,
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  isDark = false,
  invalid = false,
  ariaLabelledBy,
}) => {
  const autoId = useId();
  const baseId = id ?? `select-${autoId}`;
  const listboxId = `${baseId}-listbox`;

  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(() => Math.max(0, options.indexOf(value)));
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen]);

  // Keep the highlighted option scrolled into view
  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const el = listRef.current.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [isOpen, activeIndex]);

  const openMenu = () => {
    setActiveIndex(Math.max(0, options.indexOf(value)));
    setIsOpen(true);
  };

  const selectIndex = (index: number) => {
    const opt = options[index];
    if (opt !== undefined) onChange(opt);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!isOpen) openMenu();
        else setActiveIndex((i) => Math.min(options.length - 1, i + 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!isOpen) openMenu();
        else setActiveIndex((i) => Math.max(0, i - 1));
        break;
      case 'Home':
        if (isOpen) {
          e.preventDefault();
          setActiveIndex(0);
        }
        break;
      case 'End':
        if (isOpen) {
          e.preventDefault();
          setActiveIndex(options.length - 1);
        }
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (isOpen) selectIndex(activeIndex);
        else openMenu();
        break;
      case 'Escape':
        if (isOpen) {
          e.preventDefault();
          e.stopPropagation(); // don't close the parent modal/drawer
          setIsOpen(false);
        }
        break;
      case 'Tab':
        setIsOpen(false);
        break;
    }
  };

  const hasValue = value !== '' && options.includes(value);

  const triggerClass = isDark
    ? `bg-night-raised text-moon ${
        invalid ? 'border-coral' : isOpen ? 'border-marigold' : 'border-night-line hover:border-marigold/50'
      } focus-visible:border-marigold focus-visible:ring-marigold/20`
    : `bg-paper text-ink ${
        invalid ? 'border-ink' : isOpen ? 'border-ink' : 'border-line hover:border-ink/40'
      } focus-visible:border-ink focus-visible:ring-ink/15`;

  const panelClass = isDark
    ? 'bg-night-raised border-night-line '
    : 'bg-paper border-line ';

  return (
    <div ref={rootRef} className="relative">
      <button
        id={baseId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-labelledby={ariaLabelledBy}
        aria-invalid={invalid || undefined}
        aria-activedescendant={isOpen ? `${baseId}-opt-${activeIndex}` : undefined}
        onClick={() => (isOpen ? setIsOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className={`w-full flex items-center justify-between gap-3 pl-4 pr-3 py-2.5 min-h-11 border-2 text-base text-left transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 ${triggerClass} ${
          isOpen ? (isDark ? 'ring-2 ring-marigold/20' : 'ring-2 ring-ink/15') : ''
        }`}
      >
        <span className={`truncate ${hasValue ? '' : 'opacity-75'}`}>{hasValue ? value : placeholder}</span>
        <ChevronDown
          size={16}
          className={`shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''} ${
            isDark ? 'text-marigold/80' : 'text-ink/70'
          }`}
        />
      </button>

      {isOpen && (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-labelledby={ariaLabelledBy}
          className={`absolute left-0 right-0 z-30 mt-2 max-h-64 overflow-y-auto border-2 p-1 ${panelClass}`}
        >
          {options.map((opt, index) => {
            const isSelected = opt === value;
            const isActive = index === activeIndex;
            return (
              <li
                key={opt}
                id={`${baseId}-opt-${index}`}
                data-index={index}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(e) => e.preventDefault()} // keep focus on trigger
                onClick={() => selectIndex(index)}
                className={`flex items-center justify-between gap-3 px-3 py-2.5 text-base leading-relaxed cursor-pointer transition-colors ${
                  isActive
                    ? isDark
                      ? 'bg-marigold/12 text-paper'
                      : 'bg-ink/8 text-ink'
                    : isDark
                    ? 'text-moon/85'
                    : 'text-ink/85'
                } ${isSelected ? 'font-semibold' : ''}`}
              >
                <span>{opt}</span>
                {isSelected && (
                  <Check size={14} className={isDark ? 'text-marigold' : 'text-ink'} />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
