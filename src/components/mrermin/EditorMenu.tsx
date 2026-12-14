import { useRef, useState } from 'react';
import { Code2, Menu, CircleHelp, Copy, Check, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from '@/lib/i18n';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { ThemeToggle } from './ThemeToggle';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

type View = 'embed' | 'imprint' | 'terms' | null;
const SNIPPET = `<iframe
  src="https://balkoneditor.de/?embed=1"
  title="3D Balcony Editor"
  width="100%"
  height="800"
  style="border:0; border-radius:12px;"
></iframe>`;

export function EditorMenu({ onTutorial }: { onTutorial: () => void }) {
  const { t } = useTranslation();
  const [menu, setMenu] = useState(false);
  const [view, setView] = useState<View>(null);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const codeRef = useRef<HTMLTextAreaElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const show = (value: View) => { setMenu(false); setView(value); setCopied(false); setCopyFailed(false); };
  const title = view === 'embed' ? t('Balkoneditor auf Ihrer Website') : view === 'imprint' ? t('Impressum') : t('AGB & Lizenzhinweise');
  async function copy() {
    try { await navigator.clipboard.writeText(SNIPPET); setCopied(true); setCopyFailed(false); }
    catch { codeRef.current?.focus(); codeRef.current?.select(); setCopyFailed(true); }
  }
  return <>
    <Sheet open={menu} onOpenChange={setMenu}>
      <SheetTrigger asChild><Button ref={menuButtonRef} variant="outline" size="icon" className="h-11 w-11 shrink-0 rounded-full" aria-label={t('Menü öffnen')}><Menu className="h-5 w-5" /></Button></SheetTrigger>
      <SheetContent className="w-full max-w-sm overflow-y-auto bg-surface [&>button]:h-11 [&>button]:w-11 [&>button]:flex [&>button]:items-center [&>button]:justify-center pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <SheetHeader className="text-left"><SheetTitle>{t('Menü')}</SheetTitle><SheetDescription>{t('Alles rund um Ihren Balkoneditor.')}</SheetDescription></SheetHeader>
        <nav aria-label={t('Menü')} className="mt-8 space-y-2">
          <Button variant="secondary" className="h-auto min-h-14 w-full justify-start gap-3 whitespace-normal text-left" onClick={() => show('embed')}><Code2 className="h-5 w-5 shrink-0" />{t('Für Hersteller: Editor einbinden')}</Button>
          <Button variant="ghost" className="min-h-12 w-full justify-start gap-3" onClick={() => { setMenu(false); onTutorial(); }}><CircleHelp className="h-5 w-5" />{t('Tutorial & Hilfe')}</Button>
        </nav>
        <div className="my-6 space-y-4 border-y border-border py-6">
          <div className="flex items-center justify-between"><span className="text-sm">{t('Sprache')}</span><LanguageSwitcher /></div>
          <div className="flex items-center justify-between"><span className="text-sm">{t('Darstellung')}</span><ThemeToggle /></div>
        </div>
        <div className="flex flex-col items-start gap-1">
          <Button variant="ghost" className="min-h-11" onClick={() => show('imprint')}>{t('Impressum')}</Button>
          <Button variant="ghost" className="min-h-11" asChild><Link to="/datenschutz">{t('Datenschutz')}</Link></Button>
          <Button variant="ghost" className="min-h-11" onClick={() => show('terms')}>{t('AGB & Lizenzhinweise')}</Button>
          <Button variant="ghost" className="min-h-11" onClick={() => { setMenu(false); window.dispatchEvent(new Event('open-cookie-settings')); }}>{t('Cookie-Einstellungen')}</Button>
        </div>
      </SheetContent>
    </Sheet>
    <Dialog open={view !== null} onOpenChange={(open) => !open && setView(null)}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-xl overflow-y-auto rounded-2xl p-5 sm:p-7 [&>button]:h-11 [&>button]:w-11 [&>button]:right-2 [&>button]:top-2 [&>button]:flex [&>button]:items-center [&>button]:justify-center" onCloseAutoFocus={(e) => { e.preventDefault(); menuButtonRef.current?.focus(); }}>
        <DialogHeader className="pr-6 text-left"><DialogTitle className="leading-snug">{title}</DialogTitle><DialogDescription>{view === 'embed' ? t('Lizenzieren statt neu entwickeln. Direkt in Ihre Website einbinden.') : t('Informationen zum Anbieter und zur Nutzung.')}</DialogDescription></DialogHeader>
        {view === 'embed' ? <div className="min-w-0 space-y-5">
          <p className="text-sm text-muted-foreground">{t('Ihre Kunden planen ihren Balkon direkt auf Ihrer Website. Für die Einbindung benötigen Sie keine eigene API: Ein Iframe genügt.')}</p>
          <div className="rounded-xl border border-border bg-muted/40 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><Code2 className="h-4 w-4" />{t('Demo sofort ausprobieren')}</div>
            <label htmlFor="embed-code" className="sr-only">{t('Einbindungscode')}</label>
            <textarea id="embed-code" ref={codeRef} readOnly value={SNIPPET} spellCheck={false} className="h-48 w-full resize-none rounded-lg border border-border bg-background p-3 font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-ring" />
            <Button onClick={copy} className="mt-3 min-h-11 w-full gap-2">{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{t(copied ? 'Code kopiert' : 'Code kopieren')}</Button>
            <p role="status" className="mt-2 text-xs text-muted-foreground">{copyFailed ? t('Bitte den markierten Code manuell kopieren.') : copied ? t('Jetzt in Ihre Website oder eine HTML-Datei einfügen.') : t('In eine HTML-Datei einfügen und im Browser öffnen – oder in den HTML-Bereich Ihrer Website kopieren.')}</p>
          </div>
          <div className="space-y-2 text-sm"><h3 className="font-semibold">{t('Demo und Herstellerlizenz')}</h3><p className="text-muted-foreground">{t('Dieser Code zeigt die öffentliche Demo. Eigenes Logo, Firmenfarben und Ihr Sortiment werden im Rahmen Ihrer Herstellerlizenz eingerichtet. Der Kundenbereich ist noch in Vorbereitung.')}</p></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border p-3"><p className="text-sm font-semibold">Standard</p><p className="mt-2 text-xl font-bold">69 €<span className="text-xs font-normal text-muted-foreground"> / {t('Monat')}</span></p><p className="mt-1 text-xs text-muted-foreground">{t('Ohne Preismodul')}</p></div>
            <div className="rounded-xl border border-border p-3"><p className="text-sm font-semibold">Pro</p><p className="mt-2 text-xl font-bold">129 €<span className="text-xs font-normal text-muted-foreground"> / {t('Monat')}</span></p><p className="mt-1 text-xs text-muted-foreground">{t('Mit Preismodul')}</p></div>
          </div>
          <p className="text-xs text-muted-foreground">{t('Orientierungspreise für Deutschland. Länderpreise, Steuern und Vertragsdetails werden im individuellen Angebot bestätigt. Noch kein Online-Abschluss.')}</p>
          <Button asChild variant="outline" className="min-h-11 w-full gap-2"><a href="mailto:info@nech.de">{t('Herstellerlizenz anfragen')}<ArrowUpRight className="h-4 w-4" /></a></Button>
        </div> : view === 'imprint' ? <div className="space-y-4 text-sm">
          <div><h3 className="font-semibold">nech — Björn Böttjer</h3><p className="mt-1 text-muted-foreground">{t('Kleinunternehmer')}</p></div>
          <address className="not-italic leading-relaxed">Alte Landstr. 7<br />79774 Albbruck</address>
          <div className="space-y-2"><p>{t('E-Mail')}: <a href="mailto:info@nech.de" className="underline">info@nech.de</a></p><p>{t('Telefon')}: <a href="tel:+4917641661893" className="underline">+49 176 41661893</a></p></div>
          <p className="rounded-lg border border-border p-4 text-xs leading-relaxed text-muted-foreground">{t('Anbieterangaben aus nech.de und dem dort veröffentlichten Lebenslauf (Stand Juli 2025). Die Anschrift muss noch als aktuelle Geschäftsanschrift bestätigt werden. Weitere Pflichtangaben werden vor Veröffentlichung geprüft.')}</p>
        </div> : <div className="space-y-4 text-sm"><ShieldCheck className="h-7 w-7 text-brand-petrol" /><p>{t('Der Balkoneditor wird Herstellern zur Einbindung auf ihrer eigenen Website lizenziert. Die öffentliche Demo ersetzt keine Herstellerlizenz.')}</p><p className="text-muted-foreground">{t('Verbindliche AGB sind noch in Vorbereitung. Preise, Leistungsumfang, Laufzeit, Kündigung, Support und Nutzungsrechte werden vor Vertragsabschluss vereinbart. Diese Hinweise sind keine fertigen AGB.')}</p><p className="text-muted-foreground">{t('Eigene 3D-Modelle und Fertigungsdaten-Export sind geplante Erweiterungen und derzeit nicht Bestandteil der Demo.')}</p></div>}
      </DialogContent>
    </Dialog>
  </>;
}
