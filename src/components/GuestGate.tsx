import { Lock, LogIn } from 'lucide-react';
import { Link } from 'react-router';
import { usePlatform } from '../context/PlatformContext';

interface GuestGateProps {
  title?: string;
}

/**
 * Ekran blokady dla niezalogowanego Gościa.
 * Materiały dydaktyczne, katalog oraz fiszki/powtórki są dostępne wyłącznie dla zalogowanych.
 */
export function GuestGate({ title = 'Materiały i fiszki tylko dla zalogowanych' }: GuestGateProps) {
  const { modeInfo, openLoginDialog, switchDemoUser } = usePlatform();
  const isDemo = modeInfo.mode === 'demo';

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <div className="space-y-5 rounded-3xl border border-burgundy/35 bg-surface p-8 text-center shadow-xs">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-burgundy-soft text-burgundy">
          <Lock className="h-7 w-7" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">{title}</h1>
          <p className="mx-auto max-w-lg text-sm leading-relaxed text-ink-muted">
            Katalog lektur, pliki do pobrania oraz interaktywne fiszki w stylu Duolingo są dostępne
            wyłącznie dla zalogowanych uczniów, którym korepetytor (Oliwia, Martyna lub Monika)
            przyznał odpowiedni dostęp.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={openLoginDialog}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-burgundy px-5 py-2.5 text-sm font-bold text-white hover:bg-burgundy-dark"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>{isDemo ? 'Zaloguj się' : 'Zaloguj się przez Google lub e-mail'}</span>
          </button>
          {isDemo ? (
            <>
              <button
                type="button"
                onClick={() => void switchDemoUser('student-a')}
                className="min-h-11 rounded-xl border border-line bg-paper px-4 py-2.5 text-sm font-semibold text-ink hover:bg-paper-strong"
              >
                Wypróbuj jako Uczeń A (Zuzanna)
              </button>
              <button
                type="button"
                onClick={() => void switchDemoUser('tutor-oliwia')}
                className="min-h-11 rounded-xl border border-line bg-paper px-4 py-2.5 text-sm font-semibold text-ink hover:bg-paper-strong"
              >
                Wejdź jako Oliwia (Korepetytor)
              </button>
            </>
          ) : null}
        </div>

        <p className="pt-2 text-xs text-ink-muted">
          <Link to="/" className="underline underline-offset-4 hover:text-ink">
            Wróć na stronę główną i kontakt
          </Link>
        </p>
      </div>
    </div>
  );
}
