import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import {
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileText,
  Lock,
  Send,
  XCircle,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import type { Material } from '../types/domain';
import { ModalDialog } from './ModalDialog';

interface MaterialCardProps {
  material: Material;
}

export function MaterialCard({ material }: MaterialCardProps) {
  const {
    modeInfo,
    currentUser,
    isAuthenticated,
    hasAccessToMaterial,
    getStudentRequestForMaterial,
    accessGrants,
    downloadMaterial,
    requestAccess,
    openLoginDialog,
  } = usePlatform();
  const isDemo = modeInfo.mode === 'demo';

  const [previewOpen, setPreviewOpen] = useState(false);
  const [requestOpen, setRequestOpen] = useState(false);
  const [note, setNote] = useState('');

  const unlocked = hasAccessToMaterial(material.id);
  const existingRequest = getStudentRequestForMaterial(material.id);
  const grantedCount = accessGrants.filter((g) => g.materialId === material.id).length;

  const handleRequestSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await requestAccess(material.id, note);
    setNote('');
    setRequestOpen(false);
  };

  return (
    <>
      <article className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-5 shadow-xs">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-paper-strong px-2.5 py-1 text-xs font-bold text-ink">
              <FileText className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
              <span>{material.fileType}</span>
              <span className="text-ink-muted">· {material.fileSizeLabel}</span>
            </span>

            {!isAuthenticated ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-line bg-paper px-2.5 py-1 text-xs font-semibold text-ink-muted">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Wymagane logowanie</span>
              </span>
            ) : currentUser.role === 'tutor' || currentUser.role === 'admin' ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-sage-soft px-2.5 py-1 text-xs font-semibold text-sage-dark">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Odblokowano dla: {grantedCount} uczn.</span>
              </span>
            ) : unlocked ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-sage-soft px-2.5 py-1 text-xs font-semibold text-sage-dark">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Dostęp przyznany</span>
              </span>
            ) : existingRequest?.status === 'pending' ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-border/60 bg-amber-soft px-2.5 py-1 text-xs font-semibold text-amber-950">
                <Clock className="h-3.5 w-3.5 text-amber-demo" aria-hidden="true" />
                <span>Prośba wysłana — oczekuje</span>
              </span>
            ) : existingRequest?.status === 'rejected' ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-burgundy/40 bg-burgundy-soft px-2.5 py-1 text-xs font-semibold text-burgundy-dark">
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Odrzucono poprzednią prośbę</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-burgundy/40 bg-burgundy-soft px-2.5 py-1 text-xs font-semibold text-burgundy-dark">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Zablokowany — wymagany dostęp</span>
              </span>
            )}
          </div>

          <div>
            <h3 className="font-display text-lg font-bold text-ink">{material.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">{material.description}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3.5">
          {!isAuthenticated ? (
            <button
              type="button"
              onClick={openLoginDialog}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-ink px-3.5 py-2 text-xs font-semibold text-paper hover:bg-ink/90"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Zaloguj się, aby sprawdzić dostęp</span>
            </button>
          ) : unlocked ? (
            <>
              <button
                type="button"
                onClick={() => void downloadMaterial(material.id)}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-sage px-3.5 py-2 text-xs font-semibold text-white hover:bg-sage-dark"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Pobierz materiał</span>
              </button>
              {material.sampleContent.trim().length > 0 ? (
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-line bg-paper px-3.5 py-2 text-xs font-semibold text-ink hover:bg-paper-strong"
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  <span>Podgląd notatki</span>
                </button>
              ) : null}
              {currentUser.role === 'tutor' || currentUser.role === 'admin' ? (
                <Link
                  to="/korepetytor"
                  className="ml-auto text-xs font-semibold text-burgundy underline underline-offset-4 hover:text-burgundy-dark"
                >
                  Zarządzaj dostępem
                </Link>
              ) : null}
            </>
          ) : existingRequest?.status === 'pending' ? (
            <p className="text-xs font-medium text-ink-muted">
              {isDemo ? (
                <>
                  Twoja prośba czeka na akceptację korepetytora. Przełącz się na konto{' '}
                  <strong>Korepetytor</strong> w górnym pasku, aby ją zatwierdzić.
                </>
              ) : (
                'Twoja prośba została przekazana do korepetytorki. Gdy odblokuje plik, pojawi się tutaj przycisk pobierania.'
              )}
            </p>
          ) : (
            <button
              type="button"
              onClick={() => setRequestOpen(true)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-burgundy px-3.5 py-2 text-xs font-semibold text-white hover:bg-burgundy-dark"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Poproś o dostęp</span>
            </button>
          )}
        </div>
      </article>

      {/* Dialog podglądu treści pliku demo */}
      <ModalDialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={material.title}
        description={`Podgląd pliku demo: ${material.fileName}`}
        wide
      >
        <div className="space-y-4">
          <pre className="whitespace-pre-wrap rounded-xl border border-line bg-paper p-4 font-sans text-sm leading-relaxed text-ink">
            {material.sampleContent}
          </pre>
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className="min-h-10 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-paper-strong"
            >
              Zamknij
            </button>
            <button
              type="button"
              onClick={() => void downloadMaterial(material.id)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-sage px-4 py-2 text-sm font-semibold text-white hover:bg-sage-dark"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Pobierz plik</span>
            </button>
          </div>
        </div>
      </ModalDialog>

      {/* Dialog wysłania prośby o dostęp */}
      <ModalDialog
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
        title="Poproś o dostęp do materiału"
        description={`Plik: ${material.title}`}
      >
        <form onSubmit={(e) => void handleRequestSubmit(e)} className="space-y-4">
          <div>
            <label htmlFor={`req-note-${material.id}`} className="mb-1 block text-sm font-semibold text-ink">
              Krótka wiadomość do korepetytora (opcjonalnie)
            </label>
            <textarea
              id={`req-note-${material.id}`}
              rows={3}
              autoFocus
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Np. Piszę sprawdzian w przyszłym tygodniu i chciałabym powtórzyć motywy."
              className="w-full rounded-lg border border-line bg-surface p-3 text-sm text-ink"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRequestOpen(false)}
              className="min-h-10 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-paper-strong"
            >
              Anuluj
            </button>
            <button
              type="submit"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-burgundy px-4 py-2 text-sm font-semibold text-white hover:bg-burgundy-dark"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Wyślij prośbę</span>
            </button>
          </div>
        </form>
      </ModalDialog>
    </>
  );
}
