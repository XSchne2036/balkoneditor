import { Link } from 'react-router-dom';
import { useTranslation } from '@/lib/i18n';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useConfigurator } from '@/store/mrermin';
import {
  BELAG_TYPEN,
  EXTRAS,
  FEUERVERZINKT_HINWEIS,
  MONTAGE_ANIMATIONEN,
  WANDSTRUKTUREN,
  WPC_FARBEN,
  WPC_HINWEIS,
  WPC_OBERFLAECHEN,
  WPC_PROFILE,
  eur,
  meter,
} from '@/lib/mrermin-data';
import { calcPrice } from '@/lib/mrermin-price';
import { findGelaender, useGelaenderCatalog } from '@/lib/gelaender-catalog';
import { RalPicker } from './RalPicker';
import { Check, Info, Plus } from 'lucide-react';
import { toast } from 'sonner';

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="space-y-2">
    <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{label}</p>
    {children}
  </div>
);

const Pill = ({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`rounded-full border px-3 py-1.5 text-sm transition ${
      active
        ? 'border-brand-petrol bg-brand-petrol text-white'
        : 'border-border bg-surface text-foreground hover:border-brand-petrol'
    }`}
  >
    {children}
  </button>
);

const Dimension = ({
  label,
  value,
  min,
  max,
  quick,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  quick?: number[];
  onChange: (v: number) => void;
}) => {
  const { t } = useTranslation();
  return (
  <Field label={label}>
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{t('individuell')}</span>
      <span className="font-semibold tabular-nums text-brand-petrol">{meter(value)}</span>
    </div>
    <Slider
      value={[value]}
      min={min}
      max={max}
      step={0.01}
      onValueChange={([v]) => onChange(v)}
      aria-label={label}
    />
    {quick && (
      <div className="flex flex-wrap gap-2 pt-1">
        {quick.map((q) => (
          <Pill key={q} active={Math.abs(value - q) < 0.005} onClick={() => onChange(q)}>
            {meter(q)}
          </Pill>
        ))}
      </div>
    )}
  </Field>
  );
};

export const StepAufbau = () => {
  const { t } = useTranslation();
  const d = useConfigurator((s) => s.data);
  const update = useConfigurator((s) => s.update);
  return (
    <div className="space-y-6">
      <Dimension
        label={t('Breite')}
        value={d.breite}
        min={1.5}
        max={6}
        quick={[2.5, 3.5, 4.5]}
        onChange={(v) => update({ breite: v })}
      />
      <Dimension
        label={t('Tiefe')}
        value={d.tiefe}
        min={1}
        max={4}
        quick={[1.5]}
        onChange={(v) => update({ tiefe: v })}
      />
      <Dimension
        label={t('Podesthöhe')}
        value={d.podesthoehe}
        min={0.5}
        max={9}
        onChange={(v) => update({ podesthoehe: v })}
      />
      <Field label={t('Etagenanzahl')}>
        <div className="inline-flex rounded-full bg-muted p-1">
          {([1, 2] as const).map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => update({ etagen: e })}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                d.etagen === e ? 'bg-brand-petrol text-white' : 'text-muted-foreground'
              }`}
            >
              {e} {t(e === 1 ? 'Etage' : 'Etagen')}
            </button>
          ))}
        </div>
      </Field>
      <Field label={t('Tragvariante')}>
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              { id: 'selbst', label: 'Selbsttragend', icon: '◫' },
              { id: 'wandseitig', label: 'Wandseitige Stützen', icon: '⊔' },
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => update({ tragvariante: option.id })}
              className={`rounded-xl border p-3 text-left text-sm transition ${
                d.tragvariante === option.id ? 'border-brand-petrol bg-brand-petrol/5' : 'border-border bg-surface'
              }`}
            >
              <span className="block text-2xl text-brand-petrol" aria-hidden="true">
                {option.icon}
              </span>
              <span className="mt-1 block font-medium">{t(option.label)}</span>
            </button>
          ))}
        </div>
      </Field>
      <Field label={t('Treppe')}>
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              { id: 'keine', label: 'Keine' },
              { id: 'erweitert', label: 'Mit Treppe' },
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => update({ treppe: option.id })}
              className={`rounded-xl border p-3 text-left text-sm transition ${
                d.treppe === option.id ? 'border-brand-petrol bg-brand-petrol/5' : 'border-border bg-surface'
              }`}
            >
              <span className="block text-2xl text-brand-petrol" aria-hidden="true">
                {option.id === 'keine' ? '—' : '▧'}
              </span>
              <span className="mt-1 block font-medium">{t(option.label)}</span>
            </button>
          ))}
        </div>
        {d.treppe === 'erweitert' && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            {(
              [
                { id: 'vorn-links', label: 'Vorn links – geradeaus' },
                { id: 'vorn-rechts', label: 'Vorn rechts – geradeaus' },
                { id: 'vorn-links-quer', label: 'Vorn links – quer (platzsparend)' },
                { id: 'vorn-rechts-quer', label: 'Vorn rechts – quer (platzsparend)' },
                { id: 'seitlich-links', label: 'Seitlich links' },
                { id: 'seitlich-rechts', label: 'Seitlich rechts' },
              ] as const
            ).map((position) => (
              <Button
                key={position.id}
                type="button"
                variant="outline"
                onClick={() => update({ treppenPosition: position.id })}
                className={`h-auto min-h-10 whitespace-normal justify-start px-3 py-2 text-left text-sm ${
                  (d.treppenPosition ?? 'vorn-rechts') === position.id
                    ? 'border-brand-petrol bg-brand-petrol/5 text-brand-petrol'
                    : 'border-border bg-surface'
                }`}
              >
                {t(position.label)}
              </Button>
            ))}
          </div>
        )}
      </Field>
    </div>
  );
};

export const StepBelag = () => {
  const { t } = useTranslation();
  const d = useConfigurator((s) => s.data);
  const updateBelag = useConfigurator((s) => s.updateBelag);
  return (
    <div className="space-y-6">
      <Field label={t('Bodenbelag-Typ')}>
        <div className="space-y-3">
          {BELAG_TYPEN.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => updateBelag({ typ: b.id })}
              className={`flex w-full gap-3 rounded-xl border p-3 text-left transition ${
                d.belag.typ === b.id ? 'border-brand-petrol bg-brand-petrol/5' : 'border-border bg-surface'
              }`}
            >
              <span
                className="h-14 w-14 shrink-0 rounded-md border border-border"
                style={{ backgroundColor: b.color }}
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{t(b.name)}</span>
                <span className="block text-xs text-muted-foreground">{t(b.sub)}</span>
                <span className="mt-1 block text-xs text-muted-foreground">{t(b.beschreibung)}</span>
              </span>
              {d.belag.typ === b.id && <Check className="ml-auto h-4 w-4 shrink-0 text-brand-petrol" />}
            </button>
          ))}
        </div>
      </Field>

      {d.belag.typ === 'wpc' && (
        <>
          <Field label={t('WPC-Profil')}>
            <div className="flex flex-wrap gap-2">
              {WPC_PROFILE.map((p) => (
                <Pill
                  key={p.id}
                  active={d.belag.wpcProfil === p.id}
                  onClick={() => updateBelag({ wpcProfil: p.id })}
                >
                  {t(p.label)}
                </Pill>
              ))}
            </div>
          </Field>
          <Field label={t('WPC-Oberfläche')}>
            <div className="flex flex-wrap gap-2">
              {WPC_OBERFLAECHEN.map((o) => (
                <Pill
                  key={o.id}
                  active={d.belag.wpcOberflaeche === o.id}
                  onClick={() => updateBelag({ wpcOberflaeche: o.id })}
                >
                  {t(o.label)}
                </Pill>
              ))}
            </div>
          </Field>
          <Field label={t('WPC-Farbe')}>
            <div className="grid grid-cols-2 gap-2">
              {WPC_FARBEN.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => updateBelag({ wpcFarbe: f.id })}
                  className={`flex items-center gap-2 rounded-md border p-2 text-left text-xs transition ${
                    d.belag.wpcFarbe === f.id ? 'border-brand-petrol' : 'border-border'
                  }`}
                >
                  <span
                    className="h-7 w-7 rounded-md border border-border"
                    style={{ backgroundColor: f.color }}
                  />
                  {t(f.label)}
                </button>
              ))}
            </div>
          </Field>
          <Tooltip>
            <TooltipTrigger asChild>
              <p className="flex cursor-help items-start gap-2 text-xs text-muted-foreground">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {t(WPC_HINWEIS)}
              </p>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">{t(WPC_HINWEIS)}</TooltipContent>
          </Tooltip>
        </>
      )}
    </div>
  );
};

export const StepFarbe = () => {
  const { t } = useTranslation();
  const d = useConfigurator((s) => s.data);
  const update = useConfigurator((s) => s.update);
  return (
    <div className="space-y-4">
      {d.oberflaeche === 'feuerverzinkt' && (
        <p className="rounded-md bg-muted p-3 text-xs text-muted-foreground">
          {t(FEUERVERZINKT_HINWEIS)}
        </p>
      )}
      <Field label={t('Oberfläche / Farbe')}>
        <RalPicker value={d.oberflaeche} onChange={(v) => update({ oberflaeche: v })} />
      </Field>
    </div>
  );
};

export const StepGelaender = () => {
  const { t, language } = useTranslation();
  const d = useConfigurator((s) => s.data);
  const update = useConfigurator((s) => s.update);
  const gelaenderKatalog = useGelaenderCatalog();
  const art = findGelaender(gelaenderKatalog, d.gelaender).art;
  return (
    <div className="space-y-6">
      <Field label={t('Geländer')}>
        <div className="grid grid-cols-2 gap-3">
          {gelaenderKatalog.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => update({ gelaender: g.id })}
              className={`relative overflow-hidden rounded-xl border p-2 text-left transition ${
                d.gelaender === g.id ? 'border-brand-petrol bg-brand-petrol/5' : 'border-border bg-surface'
              }`}
            >
              <img
                src={g.img}
                alt={language === 'en' && g.nameEn ? g.nameEn : t(g.name)}
                loading="lazy"
                className="h-20 w-full rounded-md bg-muted object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.visibility = 'hidden';
                }}
              />
              <span className="mt-2 block text-xs font-medium">{language === 'en' && g.nameEn ? g.nameEn : t(g.name)}</span>
              {d.gelaender === g.id && (
                <Check className="absolute right-2 top-2 h-4 w-4 text-brand-petrol" />
              )}
            </button>
          ))}
        </div>
      </Field>
      {(art === 'glas' || art === 'alublech') && (
        <Field label={t('RAL-Farbe Rahmen')}>
          <RalPicker
            value={d.gelaenderFarbe ?? 'feuerverzinkt'}
            onChange={(v) => update({ gelaenderFarbe: v })}
          />
        </Field>
      )}
    </div>
  );
};

export const StepWand = () => {
  const { t } = useTranslation();
  const d = useConfigurator((s) => s.data);
  const update = useConfigurator((s) => s.update);
  return (
    <Field label={t('Wandstruktur')}>
      <div className="grid grid-cols-2 gap-3">
        {WANDSTRUKTUREN.map((w) => (
          <button
            key={w.id}
            type="button"
            onClick={() => update({ wand: w.id })}
            className={`rounded-xl border p-2 text-left transition ${
              d.wand === w.id ? 'border-brand-petrol bg-brand-petrol/5' : 'border-border bg-surface'
            }`}
          >
            <span
              className="block h-16 w-full rounded-md border border-border"
              style={{ background: `linear-gradient(135deg, ${w.color}, ${w.accent})` }}
              aria-hidden="true"
            />
            <span className="mt-2 block text-xs font-medium">{t(w.label)}</span>
          </button>
        ))}
      </div>
    </Field>
  );
};

export const StepExtras = () => {
  const { t } = useTranslation();
  const d = useConfigurator((s) => s.data);
  const update = useConfigurator((s) => s.update);
  const toggleExtra = useConfigurator((s) => s.toggleExtra);
  return (
    <div className="space-y-6">
      <Field label={t('Montageanimation')}>
        <div className="inline-flex flex-wrap rounded-full bg-muted p-1">
          {MONTAGE_ANIMATIONEN.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => update({ montageAnimation: m.id })}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                d.montageAnimation === m.id ? 'bg-brand-petrol text-white' : 'text-muted-foreground'
              }`}
            >
              {t(m.label)}
            </button>
          ))}
        </div>
      </Field>
      <div className="space-y-3">
        {EXTRAS.map((e) => {
          const active = d.extras[e.id];
          return (
            <div key={e.id} className="rounded-xl border border-border bg-surface p-4">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base font-semibold">{t(e.name)}</h3>
                <span className="shrink-0 text-lg font-bold tabular-nums text-brand-petrol">
                  {eur(e.preis)}
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{t(e.beschreibung)}</p>
              <Button
                variant={active ? 'ghost' : 'default'}
                size="sm"
                onClick={() => toggleExtra(e.id)}
                className={`mt-3 ${active ? 'text-brand-petrol' : 'bg-brand-petrol hover:bg-brand-petrol-2'}`}
              >
                {active ? (
                  <>
                    <Check className="mr-1 h-4 w-4" />{t('Hinzugefügt')}</>
                ) : (
                  <>
                    <Plus className="mr-1 h-4 w-4" />{t('Hinzufügen')}</>
                )}
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const StepKontakt = () => {
  const { t, language } = useTranslation();
  const k = useConfigurator((s) => s.kontakt);
  const data = useConfigurator((s) => s.data);
  const setKontakt = useConfigurator((s) => s.setKontakt);
  const reset = useConfigurator((s) => s.reset);
  const gelaenderKatalog = useGelaenderCatalog();

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const price = calcPrice(data, gelaenderKatalog);
    const selectedRailing = findGelaender(gelaenderKatalog, data.gelaender);
    const railingName = language === 'en' && selectedRailing.nameEn ? selectedRailing.nameEn : t(selectedRailing.name);
    const stairLabels: Record<string, string> = {
      'vorn-links': 'Vorn links – geradeaus', 'vorn-rechts': 'Vorn rechts – geradeaus',
      'vorn-links-quer': 'Vorn links – quer (platzsparend)', 'vorn-rechts-quer': 'Vorn rechts – quer (platzsparend)',
      'seitlich-links': 'Seitlich links', 'seitlich-rechts': 'Seitlich rechts',
    };
    const lines = [
      t('Demo-Anfrage: kein Balkonauftrag. Mr.Ermin Deutschland verkauft Softwarelizenzen, keine Balkone.'),
      `${t('Anrede')}: ${t(k.anrede)}`,
      `Name: ${k.vorname} ${k.nachname}`,
      k.firma ? `${t('Firma')}: ${k.firma}` : '',
      `${t('E-Mail')}: ${k.email}`,
      `${t('Telefon')}: ${k.telefon}`,
      `${t('Adresse')}: ${k.strasse}, ${k.plz} ${k.ort}, ${k.land}`,
      '', `${t('Konfiguration')}:`,
      `- ${t('Breite')}: ${meter(data.breite)}`,
      `- ${t('Tiefe')}: ${meter(data.tiefe)}`,
      `- ${t('Podesthöhe')}: ${meter(data.podesthoehe)}`,
      `- ${t('Etagen')}: ${data.etagen}`,
      `- ${t('Tragvariante')}: ${t(data.tragvariante === 'selbst' ? 'Selbsttragend' : 'Wandseitige Stützen')}`,
      `- ${t('Treppe')}: ${data.treppe === 'erweitert'
        ? `${t('Treppe mit Anschluss-Podest')} (${t(stairLabels[data.treppenPosition ?? 'vorn-rechts'])})` : t('keine')}`,
      `- ${t('Belag')}: ${t(BELAG_TYPEN.find((b) => b.id === data.belag.typ)?.name ?? data.belag.typ)}`,
      ...(data.belag.typ === 'wpc' ? [
        `- ${t('WPC-Profil')}: ${t(WPC_PROFILE.find((p) => p.id === data.belag.wpcProfil)?.label ?? '')}`,
        `- ${t('WPC-Oberfläche')}: ${t(WPC_OBERFLAECHEN.find((o) => o.id === data.belag.wpcOberflaeche)?.label ?? '')}`,
        `- ${t('WPC-Farbe')}: ${t(WPC_FARBEN.find((f) => f.id === data.belag.wpcFarbe)?.label ?? '')}`,
      ] : []),
      `- ${t('Oberfläche')}: ${data.oberflaeche === 'feuerverzinkt' ? t('Feuerverzinkt') : `RAL ${data.oberflaeche}`}`,
      `- ${t('Geländer')}: ${railingName}`,
      `- ${t('Wandstruktur')}: ${t(WANDSTRUKTUREN.find((w) => w.id === data.wand)?.label ?? '')}`,
      '', `${t('Positionen')}:`,
      ...price.items.map((i) => `- ${i.label === selectedRailing.name ? railingName : t(i.label)}: ${eur(i.value)}`),
      `${t('Gesamt inkl. MwSt.')}: ${eur(price.brutto)}`,
      '', `${t('Nachricht')}:`, k.nachricht,
    ].filter(Boolean);

    const href = `mailto:info@mrermin.de?subject=${encodeURIComponent(
      `${t('Demo-Anfrage')} ${k.vorname} ${k.nachname}`
    )}&body=${encodeURIComponent(lines.join('\n'))}`;
    window.location.href = href;
    toast.success(t('Ihr E-Mail-Programm öffnet einen Entwurf. Bitte dort selbst absenden.'));
  };

  return (
    <form className="space-y-4" onSubmit={submit}>
      <div className="space-y-2">
        <Label htmlFor="anrede">{t('Anrede')}</Label>
        <Select value={k.anrede} onValueChange={(v) => setKontakt({ anrede: v as typeof k.anrede })}>
          <SelectTrigger id="anrede">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Herr">{t('Herr')}</SelectItem>
            <SelectItem value="Frau">{t('Frau')}</SelectItem>
            <SelectItem value="Divers">{t('Divers')}</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="vorname">{t('Vorname*')}</Label>
          <Input id="vorname" required value={k.vorname} onChange={(e) => setKontakt({ vorname: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="nachname">{t('Nachname*')}</Label>
          <Input id="nachname" required value={k.nachname} onChange={(e) => setKontakt({ nachname: e.target.value })} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="firma">{t('Firma (optional)')}</Label>
        <Input id="firma" value={k.firma} onChange={(e) => setKontakt({ firma: e.target.value })} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="email">{t('E-Mail*')}</Label>
          <Input id="email" type="email" required value={k.email} onChange={(e) => setKontakt({ email: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="telefon">{t('Telefon*')}</Label>
          <Input id="telefon" required value={k.telefon} onChange={(e) => setKontakt({ telefon: e.target.value })} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="strasse">{t('Straße*')}</Label>
        <Input id="strasse" required value={k.strasse} onChange={(e) => setKontakt({ strasse: e.target.value })} />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-2">
          <Label htmlFor="plz">{t('PLZ*')}</Label>
          <Input id="plz" required value={k.plz} onChange={(e) => setKontakt({ plz: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ort">{t('Ort*')}</Label>
          <Input id="ort" required value={k.ort} onChange={(e) => setKontakt({ ort: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="land">{t('Land')}</Label>
          <Select value={k.land} onValueChange={(v) => setKontakt({ land: v })}>
            <SelectTrigger id="land">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="DE">DE</SelectItem>
              <SelectItem value="AT">AT</SelectItem>
              <SelectItem value="CH">CH</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="nachricht">{t('Nachricht')}</Label>
        <Textarea id="nachricht" rows={4} value={k.nachricht} onChange={(e) => setKontakt({ nachricht: e.target.value })} />
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">{t('Dies ist eine Demo-Anfrage, kein Balkonauftrag. Beim Absenden öffnet sich Ihr E-Mail-Programm; erst dort wird die Nachricht versendet.')} <Link to="/datenschutz" target="_blank" rel="noopener noreferrer" className="underline">{t('Datenschutzerklärung')}</Link></p>
      <div className="flex items-start gap-2">
        <Checkbox
          id="dsgvo"
          checked={k.dsgvo}
          onCheckedChange={(v) => setKontakt({ dsgvo: Boolean(v) })}
          required
        />
        <Label htmlFor="dsgvo" className="text-xs font-normal leading-snug text-muted-foreground">{t('Ich habe die Datenschutzhinweise zur Anfrage zur Kenntnis genommen.*')}</Label>
      </div>
      <Button type="submit" disabled={!k.dsgvo} className="w-full bg-brand-petrol hover:bg-brand-petrol-2">{t('Anfrage absenden')}</Button>
      <Button type="button" variant="outline" className="w-full" onClick={reset}>{t('Neue Konfiguration starten')}</Button>
    </form>
  );
};
