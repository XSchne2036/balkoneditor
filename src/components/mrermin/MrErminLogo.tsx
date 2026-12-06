import { useTranslation } from '@/lib/i18n';
import logo from '@/assets/mrermin-logo.png';

export const MrErminLogo = ({ className = '' }: { className?: string }) => {
  const { t } = useTranslation();
  return (
  <div className={`flex shrink-0 items-center gap-2 ${className}`}>
    <img
      src={logo}
      alt="Mr. Ermin Logo"
      width={44}
      height={44}
      className="h-11 w-11 rounded-md object-contain"
    />
    <span className="hidden min-[480px]:flex flex-col leading-none">
      <span className="text-[15px] font-extrabold uppercase tracking-[0.18em] text-brand-petrol">
        Mr. Ermin
      </span>
      <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.28em] text-muted-foreground">
        {t('Balkon-Konfigurator')}
      </span>
    </span>
  </div>
  );
};
