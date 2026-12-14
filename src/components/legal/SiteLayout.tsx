import { Link, Outlet } from 'react-router-dom';
import { useTranslation } from '@/lib/i18n';

export default function SiteLayout() {
  const { t } = useTranslation();
  return <div className="pb-[calc(88px+env(safe-area-inset-bottom))] sm:pb-[calc(44px+env(safe-area-inset-bottom))]">
    <Outlet />
    <footer className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <nav aria-label={t('Rechtliche Informationen')} className="mx-auto grid max-w-3xl grid-cols-2 text-center text-xs sm:grid-cols-4">
        <Link className="flex min-h-11 items-center justify-center px-2 underline underline-offset-4" to="/impressum">{t('Impressum')}</Link>
        <Link className="flex min-h-11 items-center justify-center px-2 underline underline-offset-4" to="/datenschutz">{t('Datenschutz')}</Link>
        <Link className="flex min-h-11 items-center justify-center px-2 underline underline-offset-4" to="/agb">{t('AGB & Lizenzhinweise')}</Link>
        <button className="min-h-11 px-2 underline underline-offset-4" type="button" onClick={() => window.dispatchEvent(new Event('open-cookie-settings'))}>{t('Cookie-Einstellungen')}</button>
      </nav>
    </footer>
  </div>;
}
