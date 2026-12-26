import { useState, type FormEvent } from 'react';
import { ShieldCheck } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { ModalDialog } from './ModalDialog';

export function LoginDialog() {
  const {
    loginDialogOpen,
    closeLoginDialog,
    signInWithGoogle,
    signInWithEmail,
    switchDemoUser,
  } = usePlatform();
  const [email, setEmail] = useState('zuzanna.kowalska@example.com');
  const [password, setPassword] = useState('demo1234');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await signInWithEmail(email, password);
  };

  return (
    <ModalDialog
      open={loginDialogOpen}
      onClose={closeLoginDialog}
      title="Zaloguj się do platformy"
      description="Materiały i fiszki są dostępne wyłącznie dla zalogowanych uczniów z przyznanym dostępem. W trybie demo logowanie Google i konto strony łączą się z tym samym profilem."
    >
      <div className="space-y-5">
        <button
          type="button"
          autoFocus
          onClick={() => void signInWithGoogle()}
          className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-paper-strong"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          <span>Kontynuuj przez Google (symulacja demo)</span>
        </button>

        <div className="relative flex items-center py-1">
          <div className="grow border-t border-line" />
          <span className="mx-3 shrink text-xs font-medium uppercase tracking-wider text-ink-muted">
            lub konto strony
          </span>
          <div className="grow border-t border-line" />
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
          <div>
            <label htmlFor="login-email" className="mb-1 block text-sm font-semibold text-ink">
              Adres e-mail
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-11 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1 block text-sm font-semibold text-ink">
              Hasło (w demo dowolne)
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="min-h-11 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink"
            />
          </div>

          <button
            type="submit"
            className="min-h-11 w-full rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-paper hover:bg-ink/90"
          >
            Zaloguj się kontem strony (demo)
          </button>
        </form>

        <div className="rounded-xl border border-line bg-paper p-3.5 text-xs text-ink-muted">
          <p className="mb-2 flex items-center gap-1.5 font-semibold text-ink">
            <ShieldCheck className="h-4 w-4 text-sage" aria-hidden="true" />
            <span>Lub przetestuj wybrane konto zespołu / ucznia:</span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'student-a', label: 'Uczeń A (Zuzanna)' },
              { id: 'student-b', label: 'Uczeń B (Jakub)' },
              { id: 'tutor-oliwia', label: 'Oliwia (Korepetytor)' },
              { id: 'tutor-martyna', label: 'Martyna (Korepetytor)' },
              { id: 'tutor-monika', label: 'Monika (Korepetytor)' },
              { id: 'admin-mikolaj', label: 'Mikołaj (Admin)' },
            ].map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => {
                  void switchDemoUser(acc.id);
                  closeLoginDialog();
                }}
                className="min-h-8 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-ink hover:bg-paper-strong"
              >
                {acc.label}
              </button>
            ))}
          </div>
          <p className="mt-2.5 leading-relaxed">
            Po podpięciu Supabase przycisk Google uruchamia realne{' '}
            <code className="rounded bg-paper-strong px-1 py-0.5 font-mono text-[11px]">
              supabase.auth.signInWithOAuth({'{'} provider: &apos;google&apos; {'}'})
            </code>
            .
          </p>
        </div>
      </div>
    </ModalDialog>
  );
}
