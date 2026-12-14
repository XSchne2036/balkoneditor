import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import { LovableMark } from '@lovable.dev/cloud-auth-js/react';
import { useTranslation } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CustomerShell } from '@/components/customer/CustomerShell';
import { useCustomerSession } from '@/components/customer/CustomerSession';
function GoogleMark() { return <svg aria-hidden="true" className="h-[18px] w-[18px] shrink-0" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>; }
export default function CustomerAuth() {
 const { t } = useTranslation(); const navigate = useNavigate(); const { user } = useCustomerSession();
 const [mode, setMode] = useState<'login'|'signup'|'reset'>('login'); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [busy, setBusy] = useState(false); const [message, setMessage] = useState(''); const [error, setError] = useState('');
 useEffect(() => { if (user) navigate('/kunden', { replace: true }); }, [user, navigate]);
 async function submit(e: React.FormEvent) {
  e.preventDefault(); setBusy(true); setMessage(''); setError('');
  try {
   sessionStorage.setItem('customer-auth-return','1');
   const result = mode === 'signup' ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } }) : mode === 'reset' ? await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + '/reset-password' }) : await supabase.auth.signInWithPassword({ email, password });
   if (result.error) throw result.error;
   if (mode === 'signup') setMessage(t('Bitte bestätige dein Konto über den Link in deiner E-Mail.'));
   if (mode === 'reset') setMessage(t('Falls ein Konto existiert, erhältst du einen Link zum Zurücksetzen.'));
  } catch (e) { setError(e instanceof Error ? e.message : t('Anmeldung fehlgeschlagen. Bitte erneut versuchen.')); } finally { setBusy(false); }
 }
 async function social(provider: 'google'|'lovable') {
  setBusy(true); setError(''); sessionStorage.setItem('customer-auth-return','1');
  try { const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin }); if (result.error) throw result.error; } catch(e) { setError(e instanceof Error ? e.message : t('Anmeldung fehlgeschlagen. Bitte erneut versuchen.')); } finally { setBusy(false); }
 }
 return <CustomerShell title="Kundenbereich"><section className="mx-auto max-w-md space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-7"><h2 className="text-xl font-semibold">{t(mode === 'signup' ? 'Konto erstellen' : mode === 'reset' ? 'Passwort zurücksetzen' : 'Anmelden')}</h2><p className="text-sm text-muted-foreground">{t('Dein Firmenprofil, deine Farben und dein Einbindungscode an einem Ort.')}</p><form onSubmit={submit} className="space-y-4"><div className="space-y-2"><Label htmlFor="customer-email">{t('E-Mail')}</Label><Input id="customer-email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} /></div>{mode !== 'reset' && <div className="space-y-2"><Label htmlFor="customer-password">{t('Passwort')}</Label><Input id="customer-password" type="password" autoComplete={mode==='signup'?'new-password':'current-password'} minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} /></div>}<Button disabled={busy} className="min-h-11 w-full">{t(busy?'Bitte warten…':mode==='signup'?'Konto erstellen':mode==='reset'?'Link senden':'Anmelden')}</Button></form>{mode !== 'reset' && <div className="space-y-3"><Button type="button" variant="outline" disabled={busy} onClick={()=>social('google')} className="min-h-11 w-full gap-2.5 border-[#747775] bg-white px-3 text-sm font-medium text-[#1F1F1F] hover:bg-[#F2F2F2]"><GoogleMark/>{t('Mit Google fortfahren')}</Button><Button type="button" variant="outline" disabled={busy} onClick={()=>social('lovable')} className="min-h-11 w-full gap-2.5"><LovableMark className="h-[18px] w-[18px]"/>{t('Mit Lovable fortfahren')}</Button></div>}<p role="status" className="text-sm text-muted-foreground">{message}</p>{error && <p role="alert" className="break-words text-sm text-destructive">{error}</p>}<div className="flex flex-wrap gap-2"><Button variant="ghost" className="min-h-11" onClick={()=>{setMode(mode==='signup'?'login':'signup');setMessage('');setError('')}}>{t(mode==='signup'?'Bereits ein Konto? Anmelden':'Neues Konto erstellen')}</Button><Button variant="ghost" className="min-h-11" onClick={()=>{setMode(mode==='reset'?'login':'reset');setMessage('');setError('')}}>{t(mode==='reset'?'Zur Anmeldung':'Passwort vergessen?')}</Button></div><p className="text-xs text-muted-foreground">{t('Ein Konto ist noch keine kostenpflichtige Lizenz.')} <Link to="/datenschutz" className="underline">{t('Datenschutz')}</Link> · <Link to="/agb" className="underline">{t('AGB & Lizenzhinweise')}</Link></p></section></CustomerShell>;
}
