import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import {
  Database,
  ScrollText,
  Shield,
  ShieldAlert,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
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
    currentUser,
    canAccessAdminPanel,
    users,
    tutors,
    auditLogs,
    modeInfo,
    updateUserRole,
    upsertTeamMember,
    removeTeamMember,
    switchDemoUser,
    openLoginDialog,
  } = usePlatform();

  const isDemo = modeInfo.mode === 'demo';
  const [tab, setTab] = useState<AdminTab>('users');
  const [logFilter, setLogFilter] = useState<'all' | AuditLogCategory>('all');

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<'tutor' | 'student' | 'admin'>('tutor');
  const [newClassLabel, setNewClassLabel] = useState('3 LO — matura podstawowa');
  const [newTutorEmail, setNewTutorEmail] = useState('');
  const [savingMember, setSavingMember] = useState(false);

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
            {isDemo ? (
              <button
                type="button"
                onClick={() => void switchDemoUser('admin-mikolaj')}
                className="min-h-11 rounded-xl bg-ink px-5 py-2.5 text-sm font-bold text-paper hover:bg-ink/90"
              >
                Przełącz na Mikołaja (Admin)
              </button>
            ) : (
              <button
                type="button"
                onClick={openLoginDialog}
                className="min-h-11 rounded-xl bg-ink px-5 py-2.5 text-sm font-bold text-paper hover:bg-ink/90"
              >
                Zaloguj się jako administrator
              </button>
            )}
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

  const handleAddMember = async (e: FormEvent) => {
    e.preventDefault();
    setSavingMember(true);
    try {
      const saved = await upsertTeamMember({
        name: newName,
        email: newEmail,
        role: newRole,
        classLabel: newRole === 'student' ? newClassLabel : undefined,
        assignedTutorEmail: newRole === 'student' ? newTutorEmail || null : null,
        authProvider: 'google',
      });
      if (saved) {
        setNewName('');
        setNewEmail('');
      }
    } finally {
      setSavingMember(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:py-10">
      <div>
        <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-muted">
          <Shield className="h-4 w-4 text-burgundy" aria-hidden="true" />
          <span>Sekcja techniczna · Administrator ({currentUser.name})</span>
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-ink sm:text-4xl">
          Panel Administratora
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Dodawaj prawdziwe adresy Gmail korepetytorek (siostry Oliwii, Martyny, Moniki), zarządzaj
          rolami, przeglądaj logi oraz konfigurację Google OAuth w Supabase.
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
          <span>Logi ({auditLogs.length})</span>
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
          <span>Supabase i Google OAuth</span>
        </button>
      </div>

      {tab === 'users' ? (
        <div className="space-y-6">
          {/* Formularz dodawania korepetytora / użytkownika po Gmailu */}
          <form
            onSubmit={(e) => void handleAddMember(e)}
            className="space-y-4 rounded-2xl border border-line bg-surface p-5 shadow-xs"
          >
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-ink">
              <UserPlus className="h-5 w-5 text-burgundy" aria-hidden="true" />
              <span>Dodaj korepetytora / użytkownika (Gmail)</span>
            </h2>
            <p className="text-xs text-ink-muted">
              Wpisz prawdziwy adres Google siostry (Oliwii), Martyny, Moniki lub nowego ucznia. Rola
              i uprawnienia aktywują się natychmiast po zalogowaniu (lub od razu, jeśli konto już
              istnieje).
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="adm-name" className="mb-1 block text-xs font-semibold text-ink">
                  Imię i nazwisko
                </label>
                <input
                  id="adm-name"
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="np. Oliwia"
                  className="min-h-10 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
                />
              </div>
              <div>
                <label htmlFor="adm-email" className="mb-1 block text-xs font-semibold text-ink">
                  Adres Gmail / e-mail
                </label>
                <input
                  id="adm-email"
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="oliwia@gmail.com"
                  className="min-h-10 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
                />
              </div>
              <div>
                <label htmlFor="adm-role" className="mb-1 block text-xs font-semibold text-ink">
                  Rola
                </label>
                <select
                  id="adm-role"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as 'tutor' | 'student' | 'admin')}
                  className="min-h-10 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
                >
                  <option value="tutor">Korepetytor (tutor)</option>
                  <option value="student">Uczeń (student)</option>
                  <option value="admin">Administrator (admin)</option>
                </select>
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={savingMember}
                  className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-burgundy px-4 py-2 text-sm font-bold text-white hover:bg-burgundy-dark disabled:opacity-60"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>{savingMember ? 'Zapisywanie…' : 'Zapisz konto'}</span>
                </button>
              </div>
            </div>

            {newRole === 'student' ? (
              <div className="grid gap-3 border-t border-line pt-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="adm-class" className="mb-1 block text-xs font-semibold text-ink">
                    Klasa i zakres ucznia
                  </label>
                  <input
                    id="adm-class"
                    type="text"
                    value={newClassLabel}
                    onChange={(e) => setNewClassLabel(e.target.value)}
                    className="min-h-10 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
                  />
                </div>
                <div>
                  <label htmlFor="adm-tutor" className="mb-1 block text-xs font-semibold text-ink">
                    Przypisany korepetytor
                  </label>
                  <select
                    id="adm-tutor"
                    value={newTutorEmail}
                    onChange={(e) => setNewTutorEmail(e.target.value)}
                    className="min-h-10 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
                  >
                    <option value="">Brak przypisania</option>
                    {tutors.map((t) => (
                      <option key={t.id} value={t.email}>
                        {t.name} ({t.email})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : null}
          </form>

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
                  <th scope="col">Rola</th>
                  <th scope="col">Akcje</th>
                </tr>
              </thead>
              <tbody>
                {manageableUsers.map((u) => {
                  const isSelf = u.email.toLowerCase() === currentUser.email.toLowerCase();
                  return (
                    <tr key={u.id}>
                      <th scope="row">
                        <div>
                          <p className="font-bold text-ink">{u.name}</p>
                          {u.classLabel ? (
                            <p className="text-xs font-normal text-ink-muted">{u.classLabel}</p>
                          ) : null}
                        </div>
                      </th>
                      <td data-label="E-mail" className="break-all text-xs text-ink-muted">
                        {u.email}
                      </td>
                      <td data-label="Korepetytor" className="text-xs font-semibold text-ink">
                        {u.role === 'student' ? resolveTutorName(u.assignedTutorId) : '—'}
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
                      <td data-label="Akcje">
                        {isSelf ? (
                          <span className="text-xs text-ink-muted">Twoje konto</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void removeTeamMember(u.email)}
                            aria-label={`Usuń konto ${u.email}`}
                            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-burgundy/40 bg-burgundy-soft px-2.5 py-1 text-xs font-semibold text-burgundy-dark hover:bg-burgundy hover:text-white"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                            <span>Usuń</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {tab === 'logs' ? (
        <div className="space-y-4">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filtr kategorii logów"
          >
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
              <caption id="admin-logs-caption">Dziennik zdarzeń systemowych</caption>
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
            <p
              className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${
                modeInfo.mode === 'supabase'
                  ? 'bg-sage-soft text-sage-dark'
                  : 'bg-amber-soft text-amber-950'
              }`}
            >
              {modeInfo.mode.toUpperCase()} — {modeInfo.label}
            </p>
            <p className="text-sm leading-relaxed text-ink-muted">
              Projekt Supabase: <strong>platforma-polski</strong> (organizacja{' '}
              <strong>Polski_Korki</strong>, region <strong>eu-central-1</strong>). Prywatny
              bucket Storage: <code className="rounded bg-paper-strong px-1 py-0.5 font-mono text-xs">tutoring-materials</code>.
            </p>
          </div>

          <div className="space-y-3 rounded-2xl border border-line bg-surface p-6">
            <h2 className="font-display text-xl font-bold text-ink">
              Konfiguracja Google OAuth (1 raz)
            </h2>
            <ol className="list-decimal space-y-2 pl-4 text-xs leading-relaxed text-ink-muted">
              <li>
                W <strong>Google Cloud Console → Credentials</strong> utwórz OAuth Client ID (Web)
                i wklej jako <em>Authorized redirect URI</em>:
                <div className="mt-1 break-all rounded-lg bg-paper p-2 font-mono text-ink">
                  https://lcwzqjeibhekfcjjiotc.supabase.co/auth/v1/callback
                </div>
              </li>
              <li>
                W <strong>Supabase → Authentication → Sign In / Providers → Google</strong> włącz
                Google i wklej Client ID oraz Client Secret.
              </li>
              <li>
                W <strong>Authentication → URL Configuration</strong> ustaw <em>Site URL</em> oraz{' '}
                <em>Redirect URLs</em> na:
                <div className="mt-1 break-all rounded-lg bg-paper p-2 font-mono text-ink">
                  https://mikolajladach.github.io/Platforma_Polski/
                </div>
              </li>
            </ol>
          </div>
        </div>
      ) : null}
    </div>
  );
}
