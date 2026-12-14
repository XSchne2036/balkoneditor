import { useTranslation } from '@/lib/i18n';
import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { MrErminLogo } from '@/components/mrermin/MrErminLogo';
import { LoaderScreen } from '@/components/mrermin/LoaderScreen';
import { Stage3D } from '@/components/mrermin/Stage3D';
import { WizardPanel } from '@/components/mrermin/WizardPanel';
import { SummarySheet } from '@/components/mrermin/SummarySheet';
import { EditorMenu } from '@/components/mrermin/EditorMenu';
import { EditorTutorial } from '@/components/mrermin/EditorTutorial';
import { useConfigurator } from '@/store/mrermin';

const MrErmin = ({ branding }: { branding?: { name: string; color: string; logo?: string } }) => {
  const { t, language } = useTranslation();
  const [ready, setReady] = useState(false);
  const embedded = !!branding || new URLSearchParams(window.location.search).get('embed') === '1';
  const [tutorial, setTutorial] = useState(() => {
    if (embedded) return false;
    try { return localStorage.getItem('balkoneditor-tutorial-dismissed') !== '1'; } catch { return true; }
  });
  const closeTutorial = () => {
    setTutorial(false);
    try { localStorage.setItem('balkoneditor-tutorial-dismissed', '1'); } catch { /* Optional preference. */ }
  };
  const next = useConfigurator((s) => s.next);
  const prev = useConfigurator((s) => s.prev);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1400);
    return () => clearTimeout(t);
  }, []);

  // Theme-Tokens global setzen, damit auch Dialoge/Sheets (Portals) die Markenfarben nutzen
  useEffect(() => {
    document.documentElement.classList.add('mrermin');
    return () => document.documentElement.classList.remove('mrermin');
  }, []);

  useEffect(() => {
    if (!branding?.color || !/^#[0-9a-f]{6}$/i.test(branding.color)) return;
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(branding.color.slice(i, i + 2), 16) / 255);
    const max = Math.max(r, g, b), min = Math.min(r, g, b), delta = max - min;
    const lightness = (max + min) / 2;
    const saturation = delta ? delta / (1 - Math.abs(2 * lightness - 1)) : 0;
    const hue = !delta ? 0 : max === r ? ((g - b) / delta + 6) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
    const value = `${hue * 60} ${saturation * 100}% ${lightness * 100}%`;
    const style = document.documentElement.style;
    const keys = ['--brand-petrol', '--brand-petrol-2'];
    const previous = keys.map((key) => style.getPropertyValue(key));
    keys.forEach((key) => style.setProperty(key, value));
    return () => keys.forEach((key, i) => previous[i] ? style.setProperty(key, previous[i]) : style.removeProperty(key));
  }, [branding?.color]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)) return;
      if (document.querySelector('[role="dialog"][data-state="open"]')) return;
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Helmet>
        <html lang={language} />
        <title>{t('Mr. Ermin Balkon-Konfigurator — 3D Balkon planen')}</title>
        <meta
          name="description"
          content={t('Balkoneditor von Mr.Ermin Deutschland: interaktive 3D-Demo für Hersteller. Software lizenzieren und auf der eigenen Website einbinden.')}
        />
        <meta property="og:title" content={t('Mr. Ermin Balkon-Konfigurator — 3D Balkon planen')} />
        <meta property="og:description" content={t('Balkoneditor von Mr.Ermin Deutschland: interaktive 3D-Demo für Hersteller. Software lizenzieren und auf der eigenen Website einbinden.')} />
        <meta property="og:locale" content={language === 'de' ? 'de_DE' : 'en_GB'} />
        <meta name="twitter:title" content={t('Mr. Ermin Balkon-Konfigurator — 3D Balkon planen')} />
        <meta name="twitter:description" content={t('Balkoneditor von Mr.Ermin Deutschland: interaktive 3D-Demo für Hersteller. Software lizenzieren und auf der eigenen Website einbinden.')} />
      </Helmet>

      {!ready && <LoaderScreen />}

      <header className="sticky top-0 z-30 flex h-[73px] items-center justify-between gap-2 border-b border-border bg-surface px-3 py-3 lg:px-6">
        {branding ? <div className="flex min-w-0 items-center gap-2">{branding.logo && <img src={branding.logo} alt={branding.name} className="h-11 w-11 rounded-md object-contain" />}<span className="max-w-40 truncate text-sm font-bold" style={{ color: branding.color }}>{branding.name || t('Firmenprofil')}</span></div> : <MrErminLogo />}
        <div className="flex items-center gap-2">
          <SummarySheet />
          <EditorMenu onTutorial={() => setTutorial(true)} />
        </div>
      </header>

      <main className="flex flex-col lg:h-[calc(100dvh-117px-env(safe-area-inset-bottom))] lg:flex-row">
        <div className="sticky top-[73px] z-10 h-[40vh] w-full bg-background lg:relative lg:top-0 lg:h-full lg:w-[60%]">
          <Stage3D />
          <EditorTutorial open={tutorial} onClose={closeTutorial} onOpen={() => setTutorial(true)} />
        </div>
        <div className="nd-panel w-full lg:h-full lg:w-[40%]">
          <WizardPanel />
        </div>
      </main>
    </div>
  );
};

export default MrErmin;
