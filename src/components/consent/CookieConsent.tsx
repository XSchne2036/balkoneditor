import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { needsAnswer, readChoice, saveChoices, type Purpose } from '@/lib/consent';
import { trackPageView, watchPixelConsent } from '@/lib/meta-pixel';
import { useLanguage } from '@/lib/i18n';

const PURPOSES: Purpose[] = ['analytics', 'advertising'];
const POLICY = '/datenschutz';

const TEXT = {
  de: {
    title: 'Ihre Privatsphäre',
    body: 'Wir zählen Besuche, ohne Sie zu identifizieren. Wenn Sie zustimmen, messen wir auch Klicks und verwenden Werbe-Cookies. Das hilft uns, die Seite zu verbessern und unsere Werbung zu messen.',
    policy: 'Datenschutzerklärung', reject: 'Alle ablehnen', accept: 'Alle akzeptieren', settings: 'Cookie-Einstellungen',
    save: 'Auswahl speichern', necessary: 'Notwendig', always: 'Immer aktiv',
    analytics: 'Statistik, bereitgestellt von Lovable', advertising: 'Werbung, bereitgestellt von Meta',
    refusal: 'Wir zählen Besuche, ohne Sie zu identifizieren.', gpc: 'Das Datenschutzsignal Ihres Browsers gilt: Statistik und Werbung bleiben aus.',
  },
  en: {
    title: 'Your privacy',
    body: 'We count visits without identifying you. If you accept, we also measure clicks and use advertising cookies. This helps us improve the site and measure our advertising.',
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

  const onPolicy = pathname === POLICY;
  useEffect(() => {
    if (!open || !onPolicy || !panelRef.current) { setPanelHeight(0); return; }
    const ro = new ResizeObserver(() => setPanelHeight(panelRef.current?.offsetHeight ?? 0));
    ro.observe(panelRef.current);
    return () => ro.disconnect();
  }, [open, onPolicy, settings]);
  useEffect(() => { document.body.style.paddingBottom = panelHeight ? `${panelHeight}px` : ''; }, [panelHeight]);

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
    <div className="space-y-4">
      <h2 className="font-display text-lg font-semibold">{settings ? tx.settings : tx.title}</h2>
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
        <p className="text-sm text-muted-foreground">
          {tx.body}{' '}<Link to={POLICY} className="underline underline-offset-2">{tx.policy}</Link>
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {settings ? (
          <Button className="flex-1" onClick={saveDraft}>{tx.save}</Button>
        ) : (
          <>
            <Button className="flex-1" onClick={() => all('denied')}>{tx.reject}</Button>
            <Button className="flex-1" onClick={() => all('granted')}>{tx.accept}</Button>
            <Button variant="ghost" className="w-full" onClick={openSettings}>{tx.settings}</Button>
          </>
        )}
      </div>
    </div>
  );

  return (
    <>
      <button type="button" onClick={openSettings}
        className="fixed bottom-2 left-2 z-40 rounded bg-background/80 px-2 py-1 text-[11px] text-muted-foreground backdrop-blur hover:text-foreground">
        {tx.settings}
      </button>
      {open && onPolicy && (
        <div ref={panelRef} role="region" aria-label={tx.title} className="fixed inset-x-0 bottom-0 z-50 border-t bg-background p-5 shadow-lg">
          <div className="mx-auto max-w-xl">{content}</div>
        </div>
      )}
      <DialogPrimitive.Root open={open && !onPolicy}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/60" />
          <DialogPrimitive.Content
            onEscapeKeyDown={(e) => e.preventDefault()} onInteractOutside={(e) => e.preventDefault()}
            aria-describedby={undefined}
            className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-background p-6 shadow-xl">
            <DialogPrimitive.Title className="sr-only">{tx.title}</DialogPrimitive.Title>
            {content}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  );
}
