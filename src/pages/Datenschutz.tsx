import { Link } from 'react-router-dom';
import { useLanguage } from '@/lib/i18n';

export default function Datenschutz() {
  const de = useLanguage((s) => s.language) === 'de';
  const open = () => window.dispatchEvent(new Event('open-cookie-settings'));
  return (
    <main className="mx-auto max-w-2xl px-6 py-12 space-y-5 text-sm leading-relaxed">
      <Link to="/" className="text-muted-foreground underline">{de ? '← Zum Konfigurator' : '← Back to configurator'}</Link>
      <h1 className="font-display text-2xl font-semibold">{de ? 'Datenschutzerklärung' : 'Privacy policy'}</h1>
      <h2 className="text-lg font-semibold">{de ? 'Statistik' : 'Analytics'}</h2>
      <p>{de
        ? 'Wir zählen Besuche, ohne Sie zu identifizieren (Anbieter: Lovable). Nur mit Ihrer Zustimmung messen wir zusätzlich Klicks.'
        : 'We count visits without identifying you (provider: Lovable). Only with your consent do we also measure clicks.'}</p>
      <h2 className="text-lg font-semibold">{de ? 'Werbung (Meta Pixel)' : 'Advertising (Meta Pixel)'}</h2>
      <p>{de
        ? 'Nur wenn Sie Werbung zustimmen, laden wir den Meta Pixel der Meta Platforms Ireland Ltd. Er setzt Cookies und übermittelt Seitenaufrufe und Geräteinformationen an Meta, um die Wirkung unserer Anzeigen zu messen, sie auszuspielen und zu optimieren. Dabei können Daten in die USA übertragen werden. Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO), die Sie jederzeit widerrufen können.'
        : 'Only if you consent to advertising do we load the Meta Pixel from Meta Platforms Ireland Ltd. It sets cookies and sends page views and device information to Meta to measure, deliver and optimise our ads. Data may be transferred to the USA. The legal basis is your consent, which you can withdraw at any time.'}</p>
      <button type="button" onClick={open} className="underline">{de ? 'Cookie-Einstellungen ändern' : 'Change cookie settings'}</button>
    </main>
  );
}
