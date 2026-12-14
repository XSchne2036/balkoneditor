import { CircleHelp, X } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

export function EditorTutorial({ open, onClose, onOpen }: { open: boolean; onClose: () => void; onOpen: () => void }) {
  const { t } = useTranslation();
  return <div className="pointer-events-none absolute inset-x-3 top-3 z-20 sm:left-5 sm:right-auto sm:top-5 sm:w-80">
    {open ? <aside aria-label={t('Kurzanleitung')} className="pointer-events-auto rounded-2xl border border-border bg-surface/95 p-3 shadow-lg backdrop-blur sm:p-4">
      <div className="flex items-center justify-between gap-2"><h2 className="flex items-center gap-2 text-sm font-semibold"><CircleHelp className="h-4 w-4 text-brand-petrol" />{t('Ihr Balkon in 3 Schritten')}</h2><button type="button" aria-label={t('Tutorial schließen')} onClick={onClose} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-muted"><X className="h-4 w-4" /></button></div>
      <ol className="space-y-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm"><li>{t('1. Maße in den Schritten einstellen.')}</li><li>{t('2. Boden, Geländer und Farben wählen.')}</li><li>{t('3. Preis prüfen und Anfrage senden.')}</li></ol>
      <p className="mt-3 border-t border-border pt-2 text-[11px] text-muted-foreground">{t('3D drehen: ziehen · Zoomen: scrollen oder zwei Finger.')}</p>
    </aside> : <button type="button" onClick={onOpen} className="pointer-events-auto flex min-h-11 items-center gap-2 rounded-full border border-border bg-surface/95 px-4 text-xs font-medium shadow-sm"><CircleHelp className="h-4 w-4" />{t('Hilfe')}</button>}
  </div>;
}
