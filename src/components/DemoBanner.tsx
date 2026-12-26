import { AlertTriangle, RotateCcw } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';

const DEMO_ACCOUNTS = [
  { id: 'guest', label: 'Gość' },
  { id: 'student-a', label: 'Uczeń A (Zuzanna)' },
  { id: 'student-b', label: 'Uczeń B (Jakub)' },
  { id: 'tutor-oliwia', label: 'Oliwia (Kor.)' },
  { id: 'tutor-martyna', label: 'Martyna (Kor.)' },
  { id: 'tutor-monika', label: 'Monika (Kor.)' },
  { id: 'admin-mikolaj', label: 'Mikołaj (Admin)' },
];

export function DemoBanner() {
  const { modeInfo, currentUser, switchDemoUser, resetDemoData } = usePlatform();

  if (modeInfo.mode !== 'demo') return null;

  return (
    <div
      role="region"
      aria-label="Pasek wersji poglądowej i przełącznik ról"
      className="border-b border-amber-border/50 bg-amber-soft text-ink"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2 text-xs">
        <p className="flex items-center gap-2 font-semibold text-amber-950">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-demo" aria-hidden="true" />
          <span>Wersja poglądowa — dane testowe, brak pełnego bezpieczeństwa produkcyjnego</span>
        </p>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-0.5 font-medium text-amber-900">Konto demo:</span>
          {DEMO_ACCOUNTS.map((acc) => {
            const active = currentUser.id === acc.id;
            return (
              <button
                key={acc.id}
                type="button"
                aria-pressed={active}
                onClick={() => void switchDemoUser(acc.id)}
                className={`min-h-8 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-ink bg-ink text-paper'
                    : 'border-amber-border/60 bg-white/85 text-ink hover:bg-white'
                }`}
              >
                {acc.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => void resetDemoData()}
            className="ml-0.5 inline-flex min-h-8 items-center gap-1 whitespace-nowrap rounded-full border border-amber-border/70 bg-white/90 px-2.5 py-1 text-xs font-semibold text-amber-950 hover:bg-white"
            title="Przywróć domyślne dane startowe"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Resetuj demo</span>
          </button>
        </div>
      </div>
    </div>
  );
}
