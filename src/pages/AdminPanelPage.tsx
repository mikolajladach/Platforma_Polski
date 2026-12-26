import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Database, ScrollText, Shield, ShieldAlert, Users } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import type { AuditLogCategory, UserRole } from '../types/domain';

type AdminTab = 'users' | 'logs' | 'supabase';

const LOG_CATEGORY_LABELS: Record<AuditLogCategory, string> = {
  auth: 'Autoryzacja',
  access: 'Dostępy',
  material: 'Materiały',
  admin: 'Admin',
  quiz: 'Fiszki',
};

export function AdminPanelPage() {
  const {
    canAccessAdminPanel,
    users,
    tutors,
    auditLogs,
    modeInfo,
    updateUserRole,
    switchDemoUser,
  } = usePlatform();

  const [tab, setTab] = useState<AdminTab>('users');
  const [logFilter, setLogFilter] = useState<'all' | AuditLogCategory>('all');

  useEffect(() => {
    document.title = 'Panel Techniczny Administratora | Polski z Klasą';
  }, []);

  if (!canAccessAdminPanel) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="space-y-4 rounded-3xl border border-burgundy/50 bg-burgundy-soft p-8 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-burgundy" aria-hidden="true" />
          <h1 className="font-display text-2xl font-bold text-ink">
            Brak dostępu do sekcji technicznej
          </h1>
          <p className="text-sm leading-relaxed text-ink-muted">
            Ten panel jest całkowicie ukryty i zablokowany dla Gościa, Ucznia oraz Korepetytora.
            Dostęp ma wyłącznie Administrator (<strong>Mikołaj</strong>).
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void switchDemoUser('admin-mikolaj')}
              className="min-h-11 rounded-xl bg-ink px-5 py-2.5 text-sm font-bold text-paper hover:bg-ink/90"
            >
              Przełącz na Mikołaja (Admin)
            </button>
            <Link
              to="/"
              className="inline-flex min-h-11 items-center rounded-xl border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink"
            >
              Wróć na stronę główną
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const filteredLogs =
    logFilter === 'all' ? auditLogs : auditLogs.filter((l) => l.category === logFilter);

  const manageableUsers = users.filter((u) => u.id !== 'guest');
  const resolveTutorName = (tutorId?: string) =>
    tutors.find((t) => t.id === tutorId)?.name ?? '—';

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:py-10">
      <div>
        <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-muted">
          <Shield className="h-4 w-4 text-burgundy" aria-hidden="true" />
          <span>Sekcja techniczna · Administrator (Mikołaj)</span>
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-ink sm:text-4xl">
          Panel Administratora
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Zarządzanie użytkownikami (Oliwia, Martyna, Monika, Mikołaj i uczniowie LO), rolami,
          podgląd logów demo oraz status integracji z backendem Supabase.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Sekcje panelu administratora">
        <button
          type="button"
          aria-pressed={tab === 'users'}
          onClick={() => setTab('users')}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold ${
            tab === 'users'
              ? 'border-ink bg-ink text-paper'
              : 'border-line bg-surface text-ink hover:bg-paper-strong'
          }`}
        >
          <Users className="h-4 w-4" aria-hidden="true" />
          <span>Użytkownicy i role ({manageableUsers.length})</span>
        </button>
        <button
          type="button"
          aria-pressed={tab === 'logs'}
          onClick={() => setTab('logs')}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold ${
            tab === 'logs'
              ? 'border-ink bg-ink text-paper'
              : 'border-line bg-surface text-ink hover:bg-paper-strong'
          }`}
        >
          <ScrollText className="h-4 w-4" aria-hidden="true" />
          <span>Logi demo ({auditLogs.length})</span>
        </button>
        <button
          type="button"
          aria-pressed={tab === 'supabase'}
          onClick={() => setTab('supabase')}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold ${
            tab === 'supabase'
              ? 'border-ink bg-ink text-paper'
              : 'border-line bg-surface text-ink hover:bg-paper-strong'
          }`}
        >
          <Database className="h-4 w-4" aria-hidden="true" />
          <span>Integracja Supabase</span>
        </button>
      </div>

      {tab === 'users' ? (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="admin-users-caption"
          className="table-wrapper"
        >
          <table className="responsive-table">
            <caption id="admin-users-caption">Lista kont, opiekunów i przypisanych ról</caption>
            <thead>
              <tr>
                <th scope="col">Użytkownik</th>
                <th scope="col">E-mail</th>
                <th scope="col">Przypisany korepetytor</th>
                <th scope="col">Logowanie</th>
                <th scope="col">Rola</th>
              </tr>
            </thead>
            <tbody>
              {manageableUsers.map((u) => (
                <tr key={u.id}>
                  <th scope="row">
                    <div>
                      <p className="font-bold text-ink">{u.name}</p>
                      {u.classLabel ? (
                        <p className="text-xs font-normal text-ink-muted">{u.classLabel}</p>
                      ) : null}
                    </div>
                  </th>
                  <td data-label="E-mail" className="text-xs text-ink-muted">
                    {u.email}
                  </td>
                  <td data-label="Korepetytor" className="text-xs font-semibold text-ink">
                    {u.role === 'student' ? resolveTutorName(u.assignedTutorId) : '—'}
                  </td>
                  <td data-label="Logowanie">
                    <span className="rounded-full bg-paper-strong px-2.5 py-1 text-xs font-semibold text-ink">
                      {u.authProvider === 'google' ? 'Konto Google' : 'Konto strony'}
                    </span>
                  </td>
                  <td data-label="Rola">
                    <label htmlFor={`role-${u.id}`} className="visually-hidden">
                      Zmień rolę dla {u.name}
                    </label>
                    <select
                      id={`role-${u.id}`}
                      value={u.role}
                      onChange={(e) => void updateUserRole(u.id, e.target.value as UserRole)}
                      className="min-h-9 rounded-lg border border-line bg-paper px-2.5 py-1 text-xs font-semibold text-ink"
                    >
                      <option value="student">Uczeń (student)</option>
                      <option value="tutor">Korepetytor (tutor)</option>
                      <option value="admin">Administrator (admin)</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {tab === 'logs' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtr kategorii logów">
            {(
              [
                { id: 'all', label: 'Wszystkie' },
                { id: 'auth', label: 'Autoryzacja' },
                { id: 'access', label: 'Dostępy' },
                { id: 'material', label: 'Materiały' },
                { id: 'quiz', label: 'Fiszki' },
                { id: 'admin', label: 'Admin' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={logFilter === opt.id}
                onClick={() => setLogFilter(opt.id)}
                className={`min-h-9 rounded-full border px-3 py-1 text-xs font-semibold ${
                  logFilter === opt.id
                    ? 'border-burgundy bg-burgundy text-white'
                    : 'border-line bg-surface text-ink hover:bg-paper-strong'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-labelledby="admin-logs-caption"
            className="table-wrapper"
          >
            <table className="responsive-table">
              <caption id="admin-logs-caption">Dziennik zdarzeń wersji poglądowej</caption>
              <thead>
                <tr>
                  <th scope="col">Akcja</th>
                  <th scope="col">Kategoria</th>
                  <th scope="col">Kto</th>
                  <th scope="col">Szczegóły</th>
                  <th scope="col">Czas</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((entry) => (
                  <tr key={entry.id}>
                    <th scope="row" className="text-xs font-bold text-ink">
                      {entry.action}
                    </th>
                    <td data-label="Kategoria">
                      <span className="rounded bg-paper-strong px-2 py-0.5 text-[11px] font-bold uppercase text-ink">
                        {LOG_CATEGORY_LABELS[entry.category]}
                      </span>
                    </td>
                    <td data-label="Kto" className="text-xs text-ink">
                      {entry.actorName}
                    </td>
                    <td data-label="Szczegóły" className="max-w-sm text-xs text-ink-muted">
                      {entry.details}
                    </td>
                    <td data-label="Czas" className="whitespace-nowrap text-xs text-ink-muted">
                      {new Date(entry.timestamp).toLocaleString('pl-PL')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {tab === 'supabase' ? (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-3 rounded-2xl border border-line bg-surface p-6">
            <h2 className="font-display text-xl font-bold text-ink">Aktualny tryb danych</h2>
            <p className="inline-block rounded-full bg-amber-soft px-3 py-1 text-xs font-bold text-amber-950">
              {modeInfo.mode.toUpperCase()} — {modeInfo.label}
            </p>
            <p className="text-sm leading-relaxed text-ink-muted">
              Aplikacja korzysta ze stabilnego interfejsu{' '}
              <code className="rounded bg-paper-strong px-1 py-0.5 font-mono text-xs">
                PlatformRepository
              </code>
              . Dzięki temu przejście z mocków na produkcyjny backend nie wymaga przebudowy UI.
            </p>
          </div>

          <div className="space-y-3 rounded-2xl border border-line bg-surface p-6">
            <h2 className="font-display text-xl font-bold text-ink">Zmienne do podmiany (.env)</h2>
            <ul className="space-y-2 text-xs font-mono text-ink">
              <li className="break-all rounded-lg bg-paper p-2.5">VITE_DATA_MODE=supabase</li>
              <li className="break-all rounded-lg bg-paper p-2.5">
                VITE_SUPABASE_URL=https://TWOJ-PROJEKT.supabase.co
              </li>
              <li className="break-all rounded-lg bg-paper p-2.5">
                VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
              </li>
            </ul>
            <p className="text-xs leading-relaxed text-ink-muted">
              Gotowy schemat bazy (w tym tabele{' '}
              <code className="rounded bg-paper-strong px-1 py-0.5 font-mono">material_access</code>{' '}
              i <code className="rounded bg-paper-strong px-1 py-0.5 font-mono">quiz_access</code>)
              znajduje się w{' '}
              <code className="rounded bg-paper-strong px-1 py-0.5 font-mono">
                supabase/schema.sql
              </code>
              .
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
