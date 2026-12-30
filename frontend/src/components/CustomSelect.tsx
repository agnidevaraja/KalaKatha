import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check } from './ArchivalIcons';

export interface SelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  /** Plain words, or a saved value with the words that people see. */
  options: readonly (string | SelectOption)[];
  placeholder?: string;
  isDark?: boolean;
  invalid?: boolean;
  ariaLabelledBy?: string;
  /** Only for a dropdown without a visible label. */
  ariaLabel?: string;
  disabled?: boolean;
}

const GAP = 8;
const MAX_LIST_HEIGHT = 288;

/**
 * KalāKathā-styled dropdown: replaces the raw browser <select> with a
 * parchment-friendly trigger, custom chevron, and a fully styled option panel.
 * Supports mouse, keyboard (Arrow keys, Home/End, Enter/Space, Escape, Tab)
 * and click-outside dismissal. The list is drawn on top of the page, next to the
 * trigger, so no card or modal can cut it off.
 */
export const CustomSelect: React.FC<CustomSelectProps> = ({
  id,
  value,
  onChange,
  options: givenOptions,
  placeholder = 'Select an option',
  isDark = false,
  invalid = false,
  ariaLabelledBy,
  ariaLabel,
  disabled = false,
}) => {
  const options = givenOptions.map((opt) => (typeof opt === 'string' ? { value: opt, label: opt } : opt));
  const selectedIndex = options.findIndex((opt) => opt.value === value);
  const autoId = useId();
  const baseId = id ?? `select-${autoId}`;
  const listboxId = `${baseId}-listbox`;

  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(() => Math.max(0, selectedIndex));
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typedRef = useRef({ text: '', at: 0 });
  const [listStyle, setListStyle] = useState<React.CSSProperties>({});

  /** Puts the list under the trigger, or above it when there is more room there. */
  const placeList = useCallback(() => {
    const box = rootRef.current?.getBoundingClientRect();
    if (!box) return;
    if (box.bottom < 0 || box.top > window.innerHeight) {
      setIsOpen(false);
      return;
    }
    const below = window.innerHeight - box.bottom - GAP * 2;
    const above = box.top - GAP * 2;
    const opensUp = below < Math.min(MAX_LIST_HEIGHT, listRef.current?.scrollHeight ?? MAX_LIST_HEIGHT) && above > below;
    setListStyle({
      left: box.left,
      width: box.width,
      maxHeight: Math.min(MAX_LIST_HEIGHT, opensUp ? above : below),
      ...(opensUp ? { bottom: window.innerHeight - box.top + GAP } : { top: box.bottom + GAP }),
    });
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return;
    placeList();
    window.addEventListener('resize', placeList);
    window.addEventListener('scroll', placeList, true);
    return () => {
      window.removeEventListener('resize', placeList);
      window.removeEventListener('scroll', placeList, true);
    };
  }, [isOpen, placeList]);

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!rootRef.current?.contains(target) && !listRef.current?.contains(target)) setIsOpen(false);
    };
    document.addEventListener('pointerdown', handler);
    return () => document.removeEventListener('pointerdown', handler);
  }, [isOpen]);

  // Keep the highlighted option scrolled into view
  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const el = listRef.current.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [isOpen, activeIndex]);

  const openMenu = () => {
    setActiveIndex(Math.max(0, selectedIndex));
    typedRef.current = { text: '', at: 0 };
    setIsOpen(true);
  };

  const selectIndex = (index: number) => {
    const opt = options[index];
    if (opt !== undefined) onChange(opt.value);
    setIsOpen(false);
  };

  /** Typing letters jumps to the first option that starts with them. */
  const jumpToTyped = (letter: string) => {
    const isNew = Date.now() - typedRef.current.at > 700;
    const text = (isNew ? '' : typedRef.current.text) + letter.toLowerCase();
    typedRef.current = { text, at: Date.now() };
    const match = options.findIndex((opt) => opt.label.toLowerCase().startsWith(text));
    if (match >= 0) setActiveIndex(match);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (isOpen && e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      jumpToTyped(e.key);
      return;
    }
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

  const hasValue = selectedIndex >= 0;

  const triggerClass = isDark
    ? `bg-[#1E1B18] text-[#EDE5D8] ${
        invalid ? 'border-[#E06A55]' : isOpen ? 'border-[#EBB146]' : 'border-[#3A332C] hover:border-[#EBB146]/50'
      } focus-visible:border-[#EBB146] focus-visible:ring-[#EBB146]/20`
    : `bg-[#FDFBF6] text-[#181513] ${
        invalid ? 'border-[#B33925]' : isOpen ? 'border-[#B33925]' : 'border-[#E0D7C7] hover:border-[#B33925]/40'
      } focus-visible:border-[#B33925] focus-visible:ring-[#B33925]/15`;

  const panelClass = isDark
    ? 'bg-[#1E1B18] border-[#3A332C] shadow-[0_12px_40px_rgba(0,0,0,0.6)]'
    : 'bg-[#FDFBF6] border-[#E0D7C7] shadow-[0_12px_40px_rgba(24,21,19,0.12)]';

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
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        aria-activedescendant={isOpen ? `${baseId}-opt-${activeIndex}` : undefined}
        disabled={disabled}
        onClick={() => (!disabled && isOpen ? setIsOpen(false) : !disabled && openMenu())}
        onKeyDown={disabled ? undefined : handleKeyDown}
        className={`w-full flex items-center justify-between gap-3 min-h-11 pl-3.5 pr-3 py-2.5 rounded-lg border text-base leading-normal text-left transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 ${triggerClass} ${
          isOpen ? (isDark ? 'ring-2 ring-[#EBB146]/20' : 'ring-2 ring-[#B33925]/15') : ''
        }`}
      >
        <span className={`min-w-0 break-words ${hasValue ? '' : 'opacity-70'}`}>
          {hasValue ? options[selectedIndex].label : placeholder}
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''} ${
            isDark ? 'text-[#EBB146]/80' : 'text-[#B33925]'
          }`}
        />
      </button>

      {isOpen && createPortal(
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel ?? 'Options'}
          onClick={(e) => e.stopPropagation()}
          style={listStyle}
          className={`font-sans fixed z-[110] m-0 list-none overflow-y-auto overscroll-contain rounded-xl border p-1.5 animate-fade-in ${panelClass}`}
        >
          {options.map((opt, index) => {
            const isSelected = index === selectedIndex;
            const isActive = index === activeIndex;
            return (
              <li
                key={opt.value}
                id={`${baseId}-opt-${index}`}
                data-index={index}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(e) => e.preventDefault()} // keep focus on trigger
                onClick={() => selectIndex(index)}
                className={`flex items-center justify-between gap-3 min-h-11 px-3 py-2 rounded-lg text-base leading-snug cursor-pointer transition-colors ${
                  isActive
                    ? isDark
                      ? 'bg-[#EBB146]/12 text-[#FAF6EE]'
                      : 'bg-[#B33925]/8 text-[#181513]'
                    : isDark
                    ? 'text-[#EDE5D8]'
                    : 'text-[#181513]'
                } ${isSelected ? 'font-semibold' : ''}`}
              >
                <span>{opt.label}</span>
                {isSelected && (
                  <Check size={14} className={isDark ? 'text-[#EBB146]' : 'text-[#B33925]'} />
                )}
              </li>
            );
          })}
        </ul>,
        document.body
      )}
    </div>
  );
};
