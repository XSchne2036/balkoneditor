import { Button } from '@/components/ui/button';
import { useLanguage } from '@/lib/i18n';

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();
  return (
    <div role="group" aria-label={language === 'de' ? 'Sprache' : 'Language'} className="inline-flex shrink-0 items-center rounded-md border border-border bg-surface p-0.5">
      {(['de', 'en'] as const).map((value) => (
        <Button key={value} type="button" variant={language === value ? 'secondary' : 'ghost'} size="sm"
          aria-label={value === 'de' ? 'Deutsch' : 'English'} aria-pressed={language === value}
          onClick={() => setLanguage(value)} className="h-8 px-2 text-xs">
          {value.toUpperCase()}
        </Button>
      ))}
    </div>
  );
}
