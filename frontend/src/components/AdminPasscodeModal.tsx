import React, { useState, useEffect, useRef } from 'react';
import { X, Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import { useModalBackdropLock } from '../utils/adminSettings';

interface AdminPasscodeModalProps {
  isDark: boolean;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdminPasscodeModal: React.FC<AdminPasscodeModalProps> = ({
  isDark,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [isBackdropLocked] = useModalBackdropLock();

  useEffect(() => {
    if (isOpen) {
      setPasscode('');
      setError(null);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBackdropLocked) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isBackdropLocked, onClose]);

  if (!isOpen) return null;

  async function hashPasscode(passcode: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(passcode);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = passcode.trim().toLowerCase();
    const hashedInput = await hashPasscode(clean);
    if (hashedInput === '943ce416b28458c752dd6f2e577f2e1184708411853b2b2f21fa147f8610cdca') {
      setError(null);
      onSuccess();
    } else {
      setError('Unauthorized access code.');
      setPasscode('');
      inputRef.current?.focus();
    }
  };

  const surface = isDark
    ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]'
    : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]';

  const inputClass = isDark
    ? 'w-full px-4 py-3 rounded-lg border border-[#3A332C] bg-[#1E1B18] text-[#EDE5D8] text-sm placeholder:text-[#EDE5D8]/35 focus:outline-none focus:border-[#EBB146] focus:ring-2 focus:ring-[#EBB146]/20 transition-colors tracking-widest'
    : 'w-full px-4 py-3 rounded-lg border border-[#E0D7C7] bg-[#FDFBF6] text-[#181513] text-sm placeholder:text-[#181513]/40 focus:outline-none focus:border-[#B33925] focus:ring-2 focus:ring-[#B33925]/15 transition-colors tracking-widest';

  const btnClass = isDark
    ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#F2BE5E]'
    : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#C9422D]';

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={() => {
          if (!isBackdropLocked) onClose();
        }}
        className={`absolute inset-0 bg-black/60 backdrop-blur-[2px] animate-fade-in ${
          isBackdropLocked ? 'cursor-not-allowed' : 'cursor-pointer'
        }`}
      />

      {/* Modal Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-passcode-title"
        className={`relative w-full max-w-md rounded-2xl border p-7 sm:p-8 shadow-2xl animate-fade-in ${surface} ${
          isDark ? 'sanctum-grain' : 'parchment-grain'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication modal"
          className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center hover:bg-current/10 transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>

        <div className="flex flex-col items-center text-center mb-6">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center border mb-4 shadow-sm ${
              isDark
                ? 'bg-[#221F1C] border-[#EBB146]/40 text-[#EBB146]'
                : 'bg-[#F2ECE1] border-[#E0D7C7] text-[#B33925]'
            }`}
          >
            <ShieldCheck size={28} />
          </div>
          <h2 id="admin-passcode-title" className="font-serif text-2xl font-normal mb-1">
            Curatorial Telemetry Portal
          </h2>
          <p className="text-xs leading-relaxed opacity-70 max-w-xs">
            Enter curator credentials to inspect live learner data.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="relative">
              <input
                ref={inputRef}
                type="password"
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Enter passcode"
                className={inputClass}
                autoComplete="off"
                aria-label="Admin passcode"
              />
              <div className="absolute right-3.5 top-3.5 pointer-events-none opacity-40">
                <Lock size={16} />
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className={`text-xs font-semibold mt-2 ${
                  isDark ? 'text-[#E06A55]' : 'text-[#B33925]'
                }`}
              >
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 rounded-lg text-xs uppercase tracking-widest font-bold border border-current/20 hover:bg-current/5 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`flex-1 px-4 py-3 rounded-lg text-xs uppercase tracking-widest font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 ${btnClass}`}
            >
              <span>Unlock</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
