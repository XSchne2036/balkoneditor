import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
export function useCompany(userId?: string) {
 const queryClient = useQueryClient();
 const profile = useQuery({queryKey:['company',userId],enabled:!!userId,queryFn:async()=>{const {data,error}=await supabase.from('profiles').select('id, company_name, website, primary_color, logo_path').eq('id',userId!).single();if(error)throw error;return data}});
 const logo = useQuery({queryKey:['company-logo',userId,profile.data?.logo_path],enabled:!!userId&&!!profile.data?.logo_path,staleTime:30*60*1000,queryFn:async()=>{const {data,error}=await supabase.storage.from('company-logos').download(profile.data!.logo_path!);if(error)throw error;return URL.createObjectURL(data)}});
 // Logo bytes are fetched with the owner's session; the local object URL is revoked on sign-out or change.
 useEffect(()=>{const url=logo.data;return()=>{if(url)URL.revokeObjectURL(url)}},[logo.data]);
 useEffect(()=>{if(!userId)queryClient.removeQueries({queryKey:['company-logo']})},[userId,queryClient]);
 return {profile,logo};
}
