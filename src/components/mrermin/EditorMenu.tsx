import { useRef, useState } from 'react';
import { Code2, Menu, CircleHelp, Copy, Check, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from '@/lib/i18n';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { ThemeToggle } from './ThemeToggle';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

type View = 'embed' | null;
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
  const title = t('Balkoneditor auf Ihrer Website');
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
          <Button asChild variant="outline" className="min-h-12 w-full justify-start"><Link to="/kunden">{t('Kundenbereich')}</Link></Button>
          <Button asChild variant="outline" className="min-h-12 w-full justify-start"><Link to="/lizenz">{t('Tarife & Bestellung')}</Link></Button>
          <Button variant="secondary" className="h-auto min-h-14 w-full justify-start gap-3 whitespace-normal text-left" onClick={() => show('embed')}><Code2 className="h-5 w-5 shrink-0" />{t('Für Hersteller: Editor einbinden')}</Button>
          <Button variant="ghost" className="min-h-12 w-full justify-start gap-3" onClick={() => { setMenu(false); onTutorial(); }}><CircleHelp className="h-5 w-5" />{t('Tutorial & Hilfe')}</Button>
        </nav>
        <div className="my-6 space-y-4 border-y border-border py-6">
          <div className="flex items-center justify-between"><span className="text-sm">{t('Sprache')}</span><LanguageSwitcher /></div>
          <div className="flex items-center justify-between"><span className="text-sm">{t('Darstellung')}</span><ThemeToggle /></div>
        </div>
        <div className="flex flex-col items-start gap-1">
          <Button variant="ghost" className="min-h-11" asChild><Link to="/impressum">{t('Impressum')}</Link></Button>
          <Button variant="ghost" className="min-h-11" asChild><Link to="/datenschutz">{t('Datenschutz')}</Link></Button>
          <Button variant="ghost" className="min-h-11" asChild><Link to="/agb">{t('AGB & Lizenzhinweise')}</Link></Button>
          <Button variant="ghost" className="min-h-11" onClick={() => { setMenu(false); window.dispatchEvent(new Event('open-cookie-settings')); }}>{t('Cookie-Einstellungen')}</Button>
        </div>
      </SheetContent>
    </Sheet>
    <Dialog open={view !== null} onOpenChange={(open) => !open && setView(null)}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-xl overflow-y-auto rounded-2xl p-5 sm:p-7 [&>button]:h-11 [&>button]:w-11 [&>button]:right-2 [&>button]:top-2 [&>button]:flex [&>button]:items-center [&>button]:justify-center" onCloseAutoFocus={(e) => { e.preventDefault(); menuButtonRef.current?.focus(); }}>
        <DialogHeader className="pr-6 text-left"><DialogTitle className="leading-snug">{title}</DialogTitle><DialogDescription>{t('Lizenzieren statt neu entwickeln. Direkt in Ihre Website einbinden.')}</DialogDescription></DialogHeader>
        <div className="min-w-0 space-y-5">
          <p className="text-sm text-muted-foreground">{t('Ihre Kunden planen ihren Balkon direkt auf Ihrer Website. Für die Einbindung benötigen Sie keine eigene API: Ein Iframe genügt.')}</p>
          <div className="rounded-xl border border-border bg-muted/40 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><Code2 className="h-4 w-4" />{t('Demo sofort ausprobieren')}</div>
            <label htmlFor="embed-code" className="sr-only">{t('Einbindungscode')}</label>
            <textarea id="embed-code" ref={codeRef} readOnly value={SNIPPET} spellCheck={false} className="h-48 w-full resize-none rounded-lg border border-border bg-background p-3 font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-ring" />
            <Button onClick={copy} className="mt-3 min-h-11 w-full gap-2">{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{t(copied ? 'Code kopiert' : 'Code kopieren')}</Button>
            <p role="status" className="mt-2 text-xs text-muted-foreground">{copyFailed ? t('Bitte den markierten Code manuell kopieren.') : copied ? t('Jetzt in Ihre Website oder eine HTML-Datei einfügen.') : t('In eine HTML-Datei einfügen und im Browser öffnen – oder in den HTML-Bereich Ihrer Website kopieren.')}</p>
          </div>
          <div className="space-y-2 text-sm"><h3 className="font-semibold">{t('Demo und Herstellerlizenz')}</h3><p className="text-muted-foreground">{t('Dieser Code zeigt die öffentliche Demo. Eigenes Logo, Firmenfarben und Ihr Sortiment werden im Rahmen Ihrer Herstellerlizenz eingerichtet. Dein Firmenprofil und die Markenvorschau findest du im Kundenbereich. Die Online-Bestellung ist derzeit nur im PayPal-Testbetrieb verfügbar.')}</p></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border p-3"><p className="text-sm font-semibold">Standard</p><p className="mt-2 text-xl font-bold">69 €<span className="text-xs font-normal text-muted-foreground"> / {t('Monat')}</span></p><p className="mt-1 text-xs text-muted-foreground">{t('Ohne Preismodul')}</p></div>
            <div className="rounded-xl border border-border p-3"><p className="text-sm font-semibold">Pro</p><p className="mt-2 text-xl font-bold">129 €<span className="text-xs font-normal text-muted-foreground"> / {t('Monat')}</span></p><p className="mt-1 text-xs text-muted-foreground">{t('Mit Preismodul')}</p></div>
          </div>
          <p className="text-xs text-muted-foreground">{t('Zwölf Monate Mindestlaufzeit bei monatlicher Zahlung. Danach wählst du zwischen Ende und monatlicher Fortsetzung.')}</p>
          <Button asChild className="min-h-11 w-full"><Link to="/lizenz">{t('Tarife & Bestellung')}</Link></Button>
          <p className="text-xs text-muted-foreground">{t('Orientierungspreise für Deutschland. Länderpreise, Steuern und Vertragsdetails werden im individuellen Angebot bestätigt. Noch kein Online-Abschluss.')}</p>
          <p className="text-xs text-muted-foreground">{t('Deutschland: Gemäß § 19 UStG wird keine Umsatzsteuer berechnet (Kleinunternehmerstatus).')}</p>
          <Link to="/agb" className="inline-flex min-h-11 items-center text-sm underline">{t('AGB & Lizenzhinweise')}</Link>
          <Button asChild variant="outline" className="min-h-11 w-full gap-2"><a href="mailto:info@mrermin.de">{t('Herstellerlizenz anfragen')}<ArrowUpRight className="h-4 w-4" /></a></Button>
        </div>
      </DialogContent>
    </Dialog>
  </>;
}
