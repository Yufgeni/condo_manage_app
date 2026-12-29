import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function ToastBanner() {
  const { toast, dismissToast } = useApp();
  if (!toast) return null;

  const toneStyles =
    toast.tone === 'success'
      ? 'bg-[#1B4332] text-white border-[#143326]'
      : toast.tone === 'error'
      ? 'bg-[#991B1B] text-white border-[#7F1D1D]'
      : 'bg-[#1E2623] text-white border-[#141917]';

  const Icon =
    toast.tone === 'success'
      ? CheckCircle2
      : toast.tone === 'error'
      ? AlertCircle
      : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md print:hidden"
    >
      <div
        className={`${toneStyles} border px-4 py-3 rounded-xl shadow-lg flex items-center justify-between gap-3`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Icon className="w-4 h-4 shrink-0 opacity-90" />
          <span className="text-sm font-medium leading-snug">{toast.text}</span>
        </div>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Cerrar notificación"
          className="p-1.5 rounded-lg hover:bg-white/15 shrink-0 cursor-pointer transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
