import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
export function useCompany(userId?: string) {
 const profile = useQuery({queryKey:['company',userId],enabled:!!userId,queryFn:async()=>{const {data,error}=await supabase.from('profiles').select('id, company_name, website, primary_color, logo_path').eq('id',userId!).single();if(error)throw error;return data}});
 const logo = useQuery({queryKey:['company-logo',userId,profile.data?.logo_path],enabled:!!userId&&!!profile.data?.logo_path,staleTime:30*60*1000,queryFn:async()=>{const {data,error}=await supabase.storage.from('company-logos').createSignedUrl(profile.data!.logo_path!,3600);if(error)throw error;return data.signedUrl}});
 return {profile,logo};
}
