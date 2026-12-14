import { useTranslation } from '@/lib/i18n';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useConfigurator } from '@/store/mrermin';
import { calcPrice } from '@/lib/mrermin-price';
import { eur } from '@/lib/mrermin-data';
import { findGelaender, useGelaenderCatalog } from '@/lib/gelaender-catalog';
import { Receipt } from 'lucide-react';

export const SummarySheet = () => {
  const { t, language } = useTranslation();
  const data = useConfigurator((s) => s.data);
  const setStep = useConfigurator((s) => s.setStep);
  const gelaenderKatalog = useGelaenderCatalog();
  const selectedRailing = findGelaender(gelaenderKatalog, data.gelaender);
  const price = calcPrice(data, gelaenderKatalog);

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          type="button"
          aria-label={t('Preisdetails anzeigen')}
          className="nd-panel h-auto flex items-center gap-2 rounded-full bg-brand-petrol px-3 py-2 text-xs font-semibold text-primary-foreground sm:text-sm"
        >
          <Receipt className="h-4 w-4" aria-hidden="true" />
          <span aria-live="polite" className="tabular-nums whitespace-normal text-right">
            {t('Demo-Preis')} · {eur(price.brutto)}
          </span>
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full overflow-y-auto bg-surface sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="uppercase tracking-widest text-brand-petrol">{t('Demo-Preisübersicht')}</SheetTitle>
        </SheetHeader>
        <p className="mt-4 rounded-lg border border-border p-3 text-xs leading-relaxed text-muted-foreground">{t('Unverbindliche Balkon-Musterpreise, einschließlich beispielhafter 19 % MwSt. Kein Balkonangebot von Mr.Ermin Deutschland. Softwarelizenzen werden separat angeboten.')}</p>
        <ul className="mt-6 space-y-2 text-sm">
          {price.items.map((i, idx) => (
            <li key={idx} className="flex justify-between gap-4 border-b border-border pb-2">
              <span className="text-muted-foreground">{language === 'en' && i.label === selectedRailing.name && selectedRailing.nameEn ? selectedRailing.nameEn : t(i.label)}</span>
              <span className="shrink-0 font-semibold tabular-nums">{eur(i.value)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">{t('Summe netto')}</span>
            <span className="font-semibold tabular-nums">{eur(price.netto)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">{t('MwSt. 19 %')}</span>
            <span className="font-semibold tabular-nums">{eur(price.mwst)}</span>
          </div>
          <div className="flex justify-between border-t border-border pt-2 text-base">
            <span className="font-semibold">{t('Gesamtpreis inkl. MwSt.')}</span>
            <span className="font-bold tabular-nums text-brand-petrol">{eur(price.brutto)}</span>
          </div>
        </div>
        <Button className="mt-6 w-full bg-brand-petrol hover:bg-brand-petrol-2" onClick={() => setStep(7)}>{t('Anfrage absenden')}</Button>
      </SheetContent>
    </Sheet>
  );
};
