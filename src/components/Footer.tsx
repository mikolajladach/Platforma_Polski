import { BookOpen } from 'lucide-react';
import { Link } from 'react-router';
import { usePlatform } from '../context/PlatformContext';

export function Footer() {
  const { modeInfo } = usePlatform();

  return (
    <footer className="mt-16 border-t border-line bg-paper-strong/60">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 text-sm text-ink-muted sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-2">
          <p className="flex items-center gap-2 font-display text-base font-bold text-ink">
            <BookOpen className="h-4 w-4 text-burgundy" aria-hidden="true" />
            <span>Polski z Klasą</span>
          </p>
          <p className="leading-relaxed">
            Indywidualne korepetycje z języka polskiego dla szkoły średniej (matura podstawowa i
            rozszerzona) oraz szkoły podstawowej (egzamin ósmoklasisty).
          </p>
        </div>

        <div className="space-y-2">
          <p className="font-bold text-ink">Nawigacja</p>
          <ul className="space-y-1.5">
            <li>
              <Link to="/" className="underline-offset-4 hover:text-ink hover:underline">
                Strona główna i kontakt
              </Link>
            </li>
            <li>
              <Link to="/katalog" className="underline-offset-4 hover:text-ink hover:underline">
                Katalog lektur i gramatyki
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2">
          <p className="font-bold text-ink">Tryb uruchomienia</p>
          <p className="leading-relaxed">{modeInfo.label}</p>
          <p className="text-xs">
            Gotowe do publikacji jako aplikacja statyczna oraz podpięcia Supabase (Auth Google,
            Postgres RLS i prywatny Storage).
          </p>
        </div>
      </div>
    </footer>
  );
}
