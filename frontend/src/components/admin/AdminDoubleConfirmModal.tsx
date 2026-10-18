import React, { useState, useEffect } from 'react';
import { AlertTriangle, ShieldAlert, X, Lock, CheckCircle2, RefreshCw } from 'lucide-react';

export interface AdminDestructiveAction {
  id: 'clear_cache' | 'purge_sessions' | 'reset_firestore';
  title: string;
  badge: string;
  description: string;
  warningDetail: string;
  confirmButtonLabel: string;
}

interface AdminDoubleConfirmModalProps {
  action: AdminDestructiveAction | null;
  isOpen: boolean;
  isDark: boolean;
  lockBackdrop?: boolean;
  isExecuting?: boolean;
  onCancel: () => void;
  onConfirm: (action: AdminDestructiveAction) => void;
}

export const AdminDoubleConfirmModal: React.FC<AdminDoubleConfirmModalProps> = ({
  action,
  isOpen,
  isDark,
  lockBackdrop = false,
  isExecuting = false,
  onCancel,
  onConfirm,
}) => {
  const [confirmText, setConfirmText] = useState('');
  const [cooldown, setCooldown] = useState(3);

  useEffect(() => {
    if (!isOpen || !action) {
      setConfirmText('');
      setCooldown(3);
      return;
    }

    setConfirmText('');
    setCooldown(3);

    const timer = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, action]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !lockBackdrop && !isExecuting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, lockBackdrop, isExecuting, onCancel]);

  if (!isOpen || !action) return null;

  const isConfirmedMatch = confirmText.trim() === 'CONFIRM';
  const isReady = isConfirmedMatch && cooldown === 0 && !isExecuting;

  const handleBackdropClick = () => {
    if (!lockBackdrop && !isExecuting) {
      onCancel();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReady) {
      onConfirm(action);
    }
  };

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="admin-confirm-title"
      aria-describedby="admin-confirm-desc"
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6"
    >
      {/* Backdrop */}
      <div
        onClick={handleBackdropClick}
        className={`absolute inset-0 bg-black/75 backdrop-blur-sm transition-opacity ${
          lockBackdrop ? 'cursor-not-allowed' : 'cursor-pointer'
        }`}
      />

      {/* Modal Container */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative z-10 w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden transition-colors ${
          isDark
            ? 'bg-[#181614] border-rose-500/40 text-[#EDE5D8]'
            : 'bg-[#FAF6EE] border-rose-600/40 text-[#181513]'
        }`}
      >
        {/* Top Warning Banner */}
        <div
          className={`px-6 py-4 border-b flex items-center justify-between gap-3 ${
            isDark
              ? 'bg-rose-950/40 border-rose-500/30 text-rose-200'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <ShieldAlert size={20} className="text-rose-500 shrink-0" />
            <span className="text-xs font-mono uppercase tracking-widest font-bold">
              {action.badge}
            </span>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isExecuting}
            aria-label="Close confirmation modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          <div className="space-y-2">
            <h2 id="admin-confirm-title" className="font-serif text-2xl font-normal">
              {action.title}
            </h2>
            <p id="admin-confirm-desc" className="text-sm opacity-80 leading-relaxed">
              {action.description}
            </p>
          </div>

          {/* Destructive Warning Callout */}
          <div
            className={`p-4 rounded-xl border text-xs leading-relaxed flex items-start gap-3 ${
              isDark
                ? 'bg-[#141210] border-rose-500/30 text-rose-300'
                : 'bg-rose-50/70 border-rose-300 text-rose-800'
            }`}
          >
            <AlertTriangle size={18} className="text-rose-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold uppercase tracking-wider block">
                Irreversible Administrative Action
              </span>
              <p>{action.warningDetail}</p>
            </div>
          </div>

          {/* Secondary Safeguard: Type CONFIRM + Cooldown status */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="admin-double-confirm-input"
                className="font-semibold uppercase tracking-wider opacity-85"
              >
                Type <span className="font-mono font-bold text-rose-500">CONFIRM</span> to proceed
              </label>
              <span className="font-mono text-[11px] flex items-center gap-1 opacity-75">
                {cooldown > 0 ? (
                  <>
                    <Lock size={12} className="text-amber-500" />
                    <span>Safety lock: {cooldown}s</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={12} className="text-emerald-500" />
                    <span>Cooldown complete</span>
                  </>
                )}
              </span>
            </div>

            <input
              id="admin-double-confirm-input"
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="Type CONFIRM in all caps"
              autoComplete="off"
              disabled={isExecuting}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm font-mono tracking-wider outline-none transition-colors ${
                isDark
                  ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8] placeholder:text-[#EDE5D8]/30 focus:border-rose-500'
                  : 'bg-white border-[#E0D7C7] text-[#181513] placeholder:text-[#181513]/35 focus:border-rose-600'
              }`}
            />
          </div>

          {lockBackdrop && (
            <p className="text-[11px] opacity-55 flex items-center gap-1.5">
              <Lock size={11} />
              <span>Backdrop lock is active. Use Cancel or the X button to dismiss.</span>
            </p>
          )}

          {/* Action Buttons: Clear distinction between Cancel and Proceed */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-3 pt-4 border-t border-current/10">
            <button
              type="button"
              onClick={onCancel}
              disabled={isExecuting}
              className={`px-5 py-2.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 ${
                isDark
                  ? 'border-[#2C2621] bg-[#1E1B18] text-[#EDE5D8] hover:bg-[#282420]'
                  : 'border-[#E0D7C7] bg-[#F2ECE1] text-[#181513] hover:bg-[#E6DEC8]'
              }`}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!isReady}
              className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-md ${
                isReady
                  ? 'bg-rose-600 hover:bg-rose-700 text-white cursor-pointer shadow-rose-600/25'
                  : 'bg-rose-600/30 text-white/50 cursor-not-allowed'
              }`}
            >
              {isExecuting ? (
                <>
                  <RefreshCw size={14} className="animate-spin" />
                  <span>Executing…</span>
                </>
              ) : cooldown > 0 ? (
                <span>Wait {cooldown}s…</span>
              ) : (
                <span>{action.confirmButtonLabel}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
