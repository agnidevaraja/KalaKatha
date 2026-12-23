import React, { useState, useEffect } from 'react';
import { AlertTriangle, MudraAlert, CloseX, RefreshSync } from '../ArchivalIcons';

export interface AdminDestructiveAction {
  id:
    | 'clear_cache'
    | 'purge_sessions'
    | 'reset_firestore'
    | 'purge_test_tributes'
    | 'purge_living_perspectives'
    | 'reset_quiz_telemetry'
    | 'invalidate_cache'
    | 'purge_all_firestore_data'
    | 'clear_telemetry';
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

  useEffect(() => {
    if (!isOpen || !action) {
      setConfirmText('');
      return;
    }
    setConfirmText('');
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

  const isConfirmed = confirmText.trim() === 'CONFIRM';
  const canExecute = isConfirmed && !isExecuting;

  const handleBackdropClick = () => {
    if (!lockBackdrop && !isExecuting) {
      onCancel();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (canExecute) {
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
        className={`relative z-10 w-[92vw] max-w-lg max-h-[88vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden transition-colors ${
          isDark
            ? 'bg-[#181614] border-rose-500/40 text-[#EDE5D8]'
            : 'bg-[#FAF6EE] border-rose-600/40 text-[#181513]'
        }`}
      >
        {/* Atlassian-Style Header */}
        <div
          className={`px-6 py-4 border-b flex items-center justify-between gap-3 ${
            isDark
              ? 'bg-rose-950/40 border-rose-500/30 text-rose-200'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <MudraAlert size={20} className="text-rose-500 shrink-0" />
            <h2 id="admin-confirm-title" className="font-serif text-lg sm:text-xl font-normal tracking-tight">
              {action.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isExecuting || lockBackdrop}
            aria-label="Close confirmation modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
          >
            <CloseX size={18} />
          </button>
        </div>

        {/* Atlassian-Style Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          <div className="space-y-2">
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
                  Irreversible Data Loss
                </span>
                <p id="admin-confirm-desc">{action.warningDetail || action.description}</p>
              </div>
            </div>
          </div>

          {/* Form Label and Input */}
          <div className="space-y-2 pt-1">
            <label
              htmlFor="admin-type-confirm-input"
              className="block text-xs font-semibold uppercase tracking-wider opacity-90"
            >
              To confirm, type <span className="font-mono font-bold text-rose-500">CONFIRM</span> below:
            </label>

            <input
              id="admin-type-confirm-input"
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="CONFIRM"
              autoComplete="off"
              disabled={isExecuting}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm font-mono tracking-wider outline-none transition-colors ${
                isDark
                  ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8] placeholder:text-[#EDE5D8]/30 focus:border-rose-500'
                  : 'bg-white border-[#E0D7C7] text-[#181513] placeholder:text-[#181513]/35 focus:border-rose-600'
              }`}
            />
          </div>

          {/* Atlassian-Style Action Footer (Aligned Right) */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-current/10">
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
              disabled={!canExecute}
              className={`inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-md ${
                canExecute
                  ? 'bg-rose-600 hover:bg-rose-700 text-white cursor-pointer shadow-rose-600/25'
                  : 'bg-rose-600/30 text-white/40 cursor-not-allowed opacity-50'
              }`}
            >
              {isExecuting ? (
                <>
                  <RefreshSync size={14} className="animate-spin" />
                  <span>Executing…</span>
                </>
              ) : (
                <span>Execute</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
