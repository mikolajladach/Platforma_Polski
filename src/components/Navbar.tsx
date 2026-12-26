import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { BookOpen, LogIn, LogOut, Menu, Shield, Sparkles, UserCheck, X } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';

const ROLE_LABELS: Record<string, string> = {
  guest: 'Gość',
  student: 'Uczeń',
  tutor: 'Korepetytor',
  admin: 'Administrator',
};

export function Navbar() {
  const {
    currentUser,
    isAuthenticated,
    canAccessTutorPanel,
    canAccessAdminPanel,
    totalXpForCurrentUser,
    openLoginDialog,
    signOut,
  } = usePlatform();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isCurrent = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const navItems: Array<{ to: string; label: string; icon?: typeof BookOpen }> = [
    { to: '/', label: 'Start' },
  ];

  // Katalog materiałów i fiszek dostępny WYŁĄCZNIE dla zalogowanych użytkowników
  if (isAuthenticated) {
    navItems.push({ to: '/katalog', label: 'Katalog materiałów' });
  }

  // Korepetytor ma swój panel i NIE widzi panelu administratora
  if (canAccessTutorPanel) {
    navItems.push({ to: '/korepetytor', label: 'Panel Korepetytora', icon: UserCheck });
  }

  // Sekcja techniczna widoczna WYŁĄCZNIE dla Administratora (Mikołaj)
  if (canAccessAdminPanel) {
    navItems.push({ to: '/admin', label: 'Panel Admina', icon: Shield });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-sm">
      <a href="#main-content" className="skip-link visually-hidden">
        Przejdź do treści głównej
      </a>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="inline-flex shrink-0 items-center gap-2.5 text-ink no-underline"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-paper shadow-xs">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-lg font-bold tracking-tight">Polski z Klasą</span>
            <span className="whitespace-nowrap text-[11px] font-medium text-ink-muted">
              Liceum &amp; Technikum · Matura
            </span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Główna nawigacja" className="hidden items-center gap-1 lg:flex">
          <ul className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    aria-current={isCurrent(item.to) ? 'page' : undefined}
                    className="nav-link inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-transparent px-3 py-2 text-sm font-medium text-ink transition-colors hover:border-line hover:bg-paper-strong"
                  >
                    {Icon ? <Icon className="h-4 w-4 shrink-0" aria-hidden="true" /> : null}
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Right account status / actions */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          {isAuthenticated ? (
            <>
              <span
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-sage-soft px-2.5 py-1 text-xs font-bold text-sage-dark"
                title="Zdobyte punkty doświadczenia w fiszkach i powtórkach"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{totalXpForCurrentUser} XP</span>
              </span>
              <div className="flex shrink-0 items-center gap-2 rounded-full border border-line bg-surface px-2.5 py-1">
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-burgundy text-xs font-bold text-white"
                >
                  {currentUser.avatarInitials}
                </span>
                <div className="flex flex-col leading-tight pr-1">
                  <span className="max-w-36 truncate whitespace-nowrap text-xs font-semibold text-ink">
                    {currentUser.name.split(' (')[0]}
                  </span>
                  <span className="whitespace-nowrap text-[11px] text-ink-muted">
                    {ROLE_LABELS[currentUser.role] ?? currentUser.role}
                    {currentUser.authProvider === 'google' ? ' · Google' : ''}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void signOut()}
                className="inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-line bg-surface px-3 py-2 text-sm font-semibold text-ink hover:bg-paper-strong"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Wyloguj</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={openLoginDialog}
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-burgundy px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-burgundy-dark"
            >
              <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Zaloguj się</span>
            </button>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-panel"
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-line bg-surface px-3 py-2 text-sm font-semibold text-ink lg:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
          <span>{mobileOpen ? 'Zamknij' : 'Menu'}</span>
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen ? (
        <div
          id="mobile-nav-panel"
          className="border-t border-line bg-surface px-4 py-4 lg:hidden"
        >
          <nav aria-label="Nawigacja mobilna">
            <ul className="grid gap-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      aria-current={isCurrent(item.to) ? 'page' : undefined}
                      className="nav-link flex min-h-11 items-center gap-2 rounded-lg border border-transparent px-3 py-2.5 text-sm font-medium text-ink hover:bg-paper-strong"
                    >
                      {Icon ? <Icon className="h-4 w-4" aria-hidden="true" /> : null}
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="mt-4 border-t border-line pt-4">
            {isAuthenticated ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-burgundy text-xs font-bold text-white"
                  >
                    {currentUser.avatarInitials}
                  </span>
                  <div className="leading-tight">
                    <p className="text-sm font-semibold text-ink">{currentUser.name}</p>
                    <p className="text-xs text-ink-muted">
                      {ROLE_LABELS[currentUser.role]} · {totalXpForCurrentUser} XP
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void signOut();
                  }}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-line bg-paper px-3 py-2 text-xs font-semibold text-ink"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Wyloguj</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openLoginDialog();
                }}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-burgundy px-4 py-2.5 text-sm font-semibold text-white"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>Zaloguj się</span>
              </button>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
