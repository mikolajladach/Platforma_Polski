import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';

export function ToastAnnouncer() {
  const { toast, dismissToast } = usePlatform();

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center sm:inset-x-auto sm:right-5 sm:justify-end"
    >
      {toast ? (
        <div
          className={`pointer-events-auto flex max-w-md items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${
            toast.tone === 'success'
              ? 'border-sage bg-sage-soft text-sage-dark'
              : toast.tone === 'error'
                ? 'border-burgundy bg-burgundy-soft text-burgundy-dark'
                : 'border-ink/20 bg-ink text-paper'
          }`}
        >
          {toast.tone === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          ) : toast.tone === 'error' ? (
            <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span className="leading-snug">{toast.text}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Zamknij komunikat"
            className="ml-1 shrink-0 rounded p-0.5 opacity-80 hover:opacity-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
