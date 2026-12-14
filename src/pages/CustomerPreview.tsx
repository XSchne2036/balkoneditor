import { Link, Navigate } from 'react-router-dom';
import { useCustomerSession } from '@/components/customer/CustomerSession';
import { useCompany } from '@/components/customer/useCompany';
import { useTranslation } from '@/lib/i18n';
import MrErmin from './MrErmin';
export default function CustomerPreview() {
 const {user,loading}=useCustomerSession(); const {profile,logo}=useCompany(user?.id); const {t}=useTranslation();
 if(loading)return <p role="status">{t('Bitte warten…')}</p>;
 if(!user)return <Navigate to="/anmelden" replace/>;
 if(profile.error||logo.error)return <p role="alert">{profile.error?.message||logo.error?.message}</p>;
 if(!profile.data || (profile.data.logo_path&&logo.isPending))return <p role="status">{t('Firmenprofil wird geladen…')}</p>;
 return <><div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-4 py-2 text-xs"><span>{t('Private Markenvorschau · keine aktive Lizenz')}</span><Link to="/kunden" className="inline-flex min-h-11 items-center underline">{t('Zum Kundenbereich')}</Link></div><MrErmin branding={{name:profile.data.company_name,color:profile.data.primary_color,logo:logo.data}} /></>;
}
