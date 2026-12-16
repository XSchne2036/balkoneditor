import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useTranslation } from '@/lib/i18n';
import { MODEL_SETUP_EUROS, MODEL_INTEGRATION_DAYS, SUPPORT_WHATSAPP, modelRequestSchema, modelRequestWhatsApp } from '@/lib/model-requests';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function ModelRequests({ userId, email, companyName }: { userId: string; email: string; companyName: string }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [saved, setSaved] = useState(false);
  const requests = useQuery({ queryKey: ['model-requests', userId, page], queryFn: async () => {
    const { data, error } = await supabase.from('model_requests').select('id, company_name, contact_name, contact_email, contact_phone, download_url, notes, created_at').eq('user_id', userId).order('created_at', { ascending: false }).order('id', { ascending: false }).range(page * 10, page * 10 + 9);
    if (error) throw error; return data;
  }});
  const submit = useMutation({ mutationFn: async (form: HTMLFormElement) => {
    const parsed = modelRequestSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!parsed.success) throw new Error(t('Bitte alle Kontaktdaten und einen gültigen HTTPS-Downloadlink angeben.'));
    const { company_name, contact_name, contact_email, contact_phone, download_url, notes } = parsed.data;
    const { error } = await supabase.from('model_requests').insert({ company_name: company_name!, contact_name: contact_name!, contact_email: contact_email!, contact_phone: contact_phone!, download_url: download_url!, notes, user_id: userId });
    if (error) throw error;
  }, onSuccess: async () => { setSaved(true); setPage(0); await queryClient.invalidateQueries({ queryKey: ['model-requests', userId] }); } });
  return <section className="space-y-5 rounded-2xl border border-border bg-surface p-5">
    <h2 className="text-xl font-semibold">{t('Eigene Geländer einbinden')}</h2>
    <p className="text-sm">{t('Einrichtungspauschale')}: {MODEL_SETUP_EUROS} € · {t('Einbindung binnen {days} Tagen').replace('{days}', String(MODEL_INTEGRATION_DAYS))}</p>
    <p className="text-sm text-muted-foreground">{t('Downloadlink von Dropbox, OneDrive, Google Drive, WeTransfer oder einem anderen Dateidienst eintragen. Bitte alle Geländer möglichst im gleichen Format bereitstellen, zum Beispiel STEP/STP oder GLB.')}</p>
    <p className="text-xs text-muted-foreground">{t('Bitte einen für uns zugänglichen Link verwenden und keine Passwörter eintragen. Die Anfrage ist keine Bestellung; die Einbindung erfolgt durch uns, nicht automatisch.')}</p>
    <form className="space-y-4" onSubmit={e => { e.preventDefault(); setSaved(false); submit.mutate(e.currentTarget); }}>
      {([['company_name','Firma',companyName,120,'text'],['contact_name','Ansprechpartner','',120,'text'],['contact_email','Kontakt-E-Mail',email,254,'email'],['contact_phone','Kontakttelefon','',40,'tel'],['download_url','Downloadlink','',2000,'url']] as const).map(([name,label,value,max,type]) => <div key={name} className="space-y-2"><Label htmlFor={`model-${name}`}>{t(label)}</Label><Input id={`model-${name}`} name={name} type={type} defaultValue={value} maxLength={max} required /></div>)}
      <div className="space-y-2"><Label htmlFor="model-notes">{t('Hinweise zu den Modellen')}</Label><textarea id="model-notes" name="notes" maxLength={2000} rows={3} className="w-full rounded-md border border-input bg-background p-3 text-sm" /></div>
      <p className="text-xs text-muted-foreground">{t('Deine Angaben werden geschützt in deinem Konto gespeichert. WhatsApp erhält sie erst, wenn du den Nachrichtenlink öffnest; senden musst du dort selbst.')} <Link to="/datenschutz" className="underline">{t('Datenschutz')}</Link></p>
      <Button disabled={submit.isPending} className="min-h-11 w-full">{t(submit.isPending ? 'Bitte warten…' : 'Modell-Anfrage speichern')}</Button>
      {submit.error && <p role="alert" className="text-sm text-destructive">{submit.error.message}</p>}
      {saved && <p role="status" className="text-sm">{t('Gespeichert. Bitte die Anfrage jetzt über WhatsApp senden, damit wir sie bearbeiten können.')}</p>}
    </form>
    <h3 className="font-semibold">{t('Meine Modell-Anfragen')}</h3>
    {requests.isPending ? <p role="status">{t('Bitte warten…')}</p> : requests.error ? <p role="alert">{requests.error.message}</p> : requests.data?.length ? <ul className="space-y-3">{requests.data.map(request => <li key={request.id} className="space-y-2 rounded-lg border border-border p-3"><p className="break-all text-sm font-medium">{request.company_name}</p><p className="break-all text-xs text-muted-foreground">{t('Anfrage gespeichert')} · {new Date(request.created_at).toLocaleDateString()} · {request.id}</p><Button asChild variant="outline" className="min-h-11 w-full"><a href={modelRequestWhatsApp(request.id, request)} target="_blank" rel="noopener noreferrer">{t('Anfrage über WhatsApp senden')}</a></Button></li>)}</ul> : <p className="text-sm text-muted-foreground">{t('Noch keine Modell-Anfragen.')}</p>}
    <div className="flex gap-2"><Button type="button" variant="ghost" disabled={page === 0} onClick={() => setPage(page - 1)}>{t('Zurück')}</Button><Button type="button" variant="ghost" disabled={requests.isPending || !requests.data?.length || requests.data.length < 10} onClick={() => setPage(page + 1)}>{t('Weiter')}</Button></div>
    <a className="block text-sm underline" href={`https://wa.me/${SUPPORT_WHATSAPP}`} target="_blank" rel="noopener noreferrer">{t('WhatsApp-Support')}: +49 176 41661893</a>
  </section>;
}