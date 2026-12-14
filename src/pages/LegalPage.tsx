import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useLanguage } from '@/lib/i18n';
import { legalContent } from '@/lib/legal-content';

export default function LegalPage({ kind }: { kind: 'imprint' | 'privacy' | 'terms' }) {
  const language = useLanguage((s) => s.language);
  const copy = legalContent[language];
  const de = language === 'de';
  const sections = kind === 'privacy' ? copy.sections : copy.licence;
  return <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 text-sm leading-relaxed sm:px-6 sm:py-12">
    <Helmet><title>{copy[kind]} · balkoneditor.de</title></Helmet>
    <div className="flex items-center justify-between gap-3"><Link to="/" className="flex min-h-11 items-center text-muted-foreground underline">{copy.back}</Link><LanguageSwitcher /></div>
    <h1 className="font-display text-3xl font-semibold">{copy[kind]}</h1>
    <p className="text-xs text-muted-foreground">{copy.updated}</p>
    {kind === 'imprint' ? <>
      <section className="space-y-3"><h2 className="text-lg font-semibold">{de ? 'Angaben gemäß § 5 DDG' : 'Provider information under section 5 German DDG'}</h2>
        <p className="font-semibold">Björn Böttjer · Mr.Ermin Deutschland</p>
        <address className="not-italic">Alte Landstr. 7<br />79774 Albbruck<br />{de ? 'Deutschland' : 'Germany'}</address>
        <p>{de ? 'balkoneditor.de ist ein Produkt von Mr.Ermin Deutschland.' : 'balkoneditor.de is a product of Mr.Ermin Deutschland.'}</p>
      </section>
      <section className="space-y-2"><h2 className="text-lg font-semibold">{de ? 'Kontakt' : 'Contact'}</h2>
        <p>E-Mail: <a className="underline" href="mailto:info@mrermin.de">info@mrermin.de</a></p>
        <p>WhatsApp: <a className="underline" href="https://wa.me/4917641661893" target="_blank" rel="noopener noreferrer">+49 176 41661893</a></p>
        <p>Web: <a className="underline" href="https://mrermin.de" target="_blank" rel="noopener noreferrer">mrermin.de</a></p>
      </section><p>{copy.tax}</p><p className="rounded-xl border border-border p-4">{copy.demo}</p>
    </> : <>{sections.map(([heading, body]) => <section className="space-y-2" key={heading}><h2 className="text-lg font-semibold">{heading}</h2><p>{body}</p></section>)}
      {kind === 'terms' ? <><p>{copy.tax}</p><a className="inline-flex min-h-11 items-center underline" href="mailto:info@mrermin.de">{de ? 'Herstellerlizenz anfragen' : 'Enquire about a manufacturer licence'}</a></> : <>
        <div className="flex flex-wrap gap-x-5 gap-y-2"><a className="underline" href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer">{de ? 'Datenschutzerklärung von Lovable' : 'Lovable’s privacy policy'}</a><a className="underline" href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener noreferrer">{de ? 'Datenschutzinformationen von Meta' : 'Meta privacy information'}</a><a className="underline" href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">{de ? 'Datenschutzinformationen von Google' : 'Google privacy information'}</a><a className="underline" href="https://www.paypal.com/webapps/mpp/ua/privacy-full" target="_blank" rel="noopener noreferrer">{de ? 'Datenschutzinformationen von PayPal' : 'PayPal privacy information'}</a><a className="underline" href="https://www.baden-wuerttemberg.datenschutz.de/" target="_blank" rel="noopener noreferrer">LfDI Baden-Württemberg</a></div>
        <button className="min-h-11 underline" type="button" onClick={() => window.dispatchEvent(new Event('open-cookie-settings'))}>{de ? 'Cookie-Einstellungen ändern' : 'Change cookie settings'}</button>
      </>}
    </>}
  </main>;
}
