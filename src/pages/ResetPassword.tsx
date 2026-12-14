import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { CustomerShell } from '@/components/customer/CustomerShell';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/lib/i18n';
export default function ResetPassword() {
 const { t } = useTranslation(); const [recovery, setRecovery] = useState(()=>window.location.hash.includes('type=recovery')); const [password,setPassword]=useState(''); const [busy,setBusy]=useState(false); const [done,setDone]=useState(false); const [error,setError]=useState('');
 useEffect(()=>{const {data:{subscription}}=supabase.auth.onAuthStateChange(event=>{if(event==='PASSWORD_RECOVERY')setRecovery(true)});return()=>subscription.unsubscribe()},[]);
 async function submit(e: React.FormEvent) {e.preventDefault();setBusy(true);setError('');try {const {error}=await supabase.auth.updateUser({password});if(error)throw error;setDone(true);}catch(e){setError(e instanceof Error?e.message:t('Passwort konnte nicht geändert werden.'));}finally{setBusy(false)}}
 return <CustomerShell title="Passwort zurücksetzen"><section className="mx-auto max-w-md space-y-4 rounded-2xl border border-border bg-surface p-6">{done?<><p role="status">{t('Dein Passwort wurde geändert.')}</p><Button asChild><Link to="/kunden">{t('Zum Kundenbereich')}</Link></Button></>:recovery?<form className="space-y-4" onSubmit={submit}><Label htmlFor="new-password">{t('Neues Passwort')}</Label><Input id="new-password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)}/><Button disabled={busy} className="min-h-11 w-full">{t('Passwort speichern')}</Button>{error&&<p role="alert" className="text-sm text-destructive">{error}</p>}</form>:<><p>{t('Bitte öffne den Link aus deiner Passwort-E-Mail.')}</p><Link to="/anmelden" className="inline-flex min-h-11 items-center underline">{t('Zur Anmeldung')}</Link></>}</section></CustomerShell>;
}
