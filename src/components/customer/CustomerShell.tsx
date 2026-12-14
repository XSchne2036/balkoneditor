import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useTranslation } from '@/lib/i18n';
export function CustomerShell({ title, children }: { title: string; children: ReactNode }) {
 const { t } = useTranslation();
 return <div className="min-h-screen bg-background text-foreground"><header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface p-4"><Link to="/" className="inline-flex min-h-11 items-center text-sm font-semibold">{t('← Zum Balkoneditor')}</Link><LanguageSwitcher /></header><main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6"><p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Mr.Ermin Deutschland</p><h1 className="text-3xl font-bold">{t(title)}</h1>{children}</main></div>;
}
