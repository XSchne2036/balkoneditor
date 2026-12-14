import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { needsAnswer, readChoice, saveChoices, type Purpose } from '@/lib/consent';
import { trackPageView, watchPixelConsent } from '@/lib/meta-pixel';
import { useLanguage } from '@/lib/i18n';
import { ShieldCheck } from 'lucide-react';

const PURPOSES: Purpose[] = ['analytics', 'advertising'];
const POLICY = '/datenschutz';

const TEXT = {
  de: {
    title: 'Ihre Privatsphäre',
    body: 'Wir zählen Besuche, ohne Sie zu identifizieren. Mit Ihrer Zustimmung messen wir Klicks und nutzen Werbe-Cookies, um die Seite und unsere Werbung zu verbessern.',
    policy: 'Datenschutzerklärung', reject: 'Alle ablehnen', accept: 'Alle akzeptieren', settings: 'Cookie-Einstellungen',
    save: 'Auswahl speichern', necessary: 'Notwendig', always: 'Immer aktiv',
    analytics: 'Statistik, bereitgestellt von Lovable', advertising: 'Werbung, bereitgestellt von Meta',
    refusal: 'Wir zählen Besuche, ohne Sie zu identifizieren.', gpc: 'Das Datenschutzsignal Ihres Browsers gilt: Statistik und Werbung bleiben aus.',
  },
  en: {
    title: 'Your privacy',
    body: 'We count visits without identifying you. With your consent, we measure clicks and use advertising cookies to improve the site and measure our advertising.',
    policy: 'Privacy policy', reject: 'Reject all', accept: 'Accept all', settings: 'Cookie settings',
    save: 'Save choices', necessary: 'Necessary', always: 'Always on',
    analytics: 'Analytics, provided by Lovable', advertising: 'Advertising, provided by Meta',
    refusal: 'We count visits without identifying you.', gpc: "Your browser's privacy signal applies: analytics and advertising stay off.",
  },
};

export default function CookieConsent() {
  const language = useLanguage((s) => s.language);
  const tx = TEXT[language];
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const [draft, setDraft] = useState<Record<Purpose, boolean>>({ analytics: false, advertising: false });
  const gpc = typeof navigator !== 'undefined' && (navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
  const panelRef = useRef<HTMLDivElement>(null);
  const [panelHeight, setPanelHeight] = useState(0);

  useEffect(() => { needsAnswer(PURPOSES).then((n) => n && setOpen(true)); }, []);
  useEffect(() => { trackPageView(); }, [pathname]);
  useEffect(() => watchPixelConsent(() => { trackPageView(); }), []);
  useEffect(() => {
    const show = () => openSettings();
    window.addEventListener('open-cookie-settings', show);
    return () => window.removeEventListener('open-cookie-settings', show);
  });

  const onPolicy = [POLICY, '/impressum', '/agb'].includes(pathname);
  useEffect(() => {
    if (!open || !onPolicy || !panelRef.current) { setPanelHeight(0); return; }
    const ro = new ResizeObserver(() => setPanelHeight(panelRef.current?.offsetHeight ?? 0));
    ro.observe(panelRef.current);
    return () => ro.disconnect();
  }, [open, onPolicy, settings]);
  useEffect(() => {
    const previous = document.body.style.paddingBottom;
    if (panelHeight) document.body.style.paddingBottom = `${panelHeight}px`;
    return () => { document.body.style.paddingBottom = previous; };
  }, [panelHeight]);

  function openSettings() {
    setDraft({ analytics: readChoice('analytics') === 'granted', advertising: readChoice('advertising') === 'granted' });
    setSettings(true); setOpen(true);
  }
  const all = (c: 'granted' | 'denied') => { saveChoices({ analytics: c, advertising: c }); setOpen(false); setSettings(false); };
  const saveDraft = () => {
    saveChoices({ analytics: draft.analytics ? 'granted' : 'denied', advertising: draft.advertising ? 'granted' : 'denied' });
    setOpen(false); setSettings(false);
  };

  const content = (
    <div className="space-y-3">
      <h2 className="flex items-center gap-2 font-display text-base font-semibold"><ShieldCheck className="h-5 w-5 shrink-0 text-brand-petrol" aria-hidden="true" />{settings ? tx.settings : tx.title}</h2>
      {settings ? (
        <div className="space-y-3 text-sm">
          {gpc && <p className="text-muted-foreground">{tx.gpc}</p>}
          <div className="flex items-center justify-between gap-4"><span>{tx.necessary}</span><span className="text-muted-foreground">{tx.always}</span></div>
          {PURPOSES.map((p) => (
            <label key={p} className="flex items-center justify-between gap-4">
              <span>{tx[p]}</span>
              <Switch checked={!gpc && draft[p]} disabled={gpc} onCheckedChange={(v) => setDraft((d) => ({ ...d, [p]: v }))} />
            </label>
          ))}
          <p className="text-muted-foreground">{tx.refusal}</p>
        </div>
      ) : (
        <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
          {tx.body}
        </p>
      )}
      <div className="flex flex-wrap gap-x-4 text-xs"><Link to={POLICY} className="inline-flex min-h-11 items-center underline underline-offset-2">{tx.policy}</Link><Link to="/impressum" className="inline-flex min-h-11 items-center underline underline-offset-2">{language === 'de' ? 'Impressum' : 'Legal notice'}</Link></div>
      <div className="grid grid-cols-2 gap-2">
        {settings ? (
          <Button className="col-span-2 min-h-11" onClick={saveDraft}>{tx.save}</Button>
        ) : (
          <>
            <Button className="min-h-11 px-2 text-xs sm:text-sm" onClick={() => all('denied')}>{tx.reject}</Button>
            <Button className="min-h-11 px-2 text-xs sm:text-sm" onClick={() => all('granted')}>{tx.accept}</Button>
            <Button variant="ghost" className="col-span-2 min-h-11 text-xs" onClick={openSettings}>{tx.settings}</Button>
          </>
        )}
      </div>
    </div>
  );

  return (
    <>
      <button type="button" onClick={openSettings}
        className="fixed bottom-[calc(96px+env(safe-area-inset-bottom))] sm:bottom-[calc(52px+env(safe-area-inset-bottom))] left-2 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface/95 text-muted-foreground shadow-sm backdrop-blur hover:text-foreground" aria-label={tx.settings} title={tx.settings}>
        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
      </button>
      {open && onPolicy && (
        <div ref={panelRef} role="region" aria-label={tx.title} className="fixed inset-x-0 bottom-0 z-[70] max-h-[85dvh] overflow-y-auto rounded-t-2xl border-t bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-lg">
          <div className="mx-auto max-w-xl">{content}</div>
        </div>
      )}
      <DialogPrimitive.Root open={open && !onPolicy}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-black/20 backdrop-blur-[2px]" />
          <DialogPrimitive.Content
            onEscapeKeyDown={(e) => e.preventDefault()} onInteractOutside={(e) => e.preventDefault()}
            aria-describedby={undefined}
            className="fixed inset-x-0 bottom-0 z-[70] max-h-[85dvh] overflow-y-auto rounded-t-2xl border border-border bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-xl sm:inset-x-auto sm:bottom-5 sm:left-5 sm:w-[440px] sm:rounded-2xl sm:p-5">
            <DialogPrimitive.Title className="sr-only">{tx.title}</DialogPrimitive.Title>
            {content}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  );
}
