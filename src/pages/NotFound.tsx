import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useTranslation } from '@/lib/i18n';
import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const { t } = useTranslation();
  const location = useLocation();

  useEffect(() => {
    // Only log in development mode to avoid information disclosure
    if (import.meta.env.DEV) {
      console.error("404 Error: User attempted to access non-existent route:", location.pathname);
    }
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <div className="text-center">
        <div className="mb-6 flex justify-center"><LanguageSwitcher /></div>
        <h1 className="mb-4 text-4xl font-bold">404</h1>
        <p className="mb-4 text-xl text-muted-foreground">{t('Seite nicht gefunden')}</p>
        <a href="/" className="text-primary underline hover:text-primary/90">
          {t('Zur Startseite')}
        </a>
      </div>
    </div>
  );
};

export default NotFound;
