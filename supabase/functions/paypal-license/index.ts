import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { normalizeLicenseDomains } from '../_shared/license-domains.ts';
import { paypalPlans, monthlyEur } from './plans.ts';
const schema = z.discriminatedUnion('action', [
 z.object({ action: z.literal('create'), requestId: z.string().uuid(), plan: z.enum(['standard','pro']), renewal: z.enum(['end','monthly']), country: z.literal('DE'), domains: z.array(z.string().max(260)).min(1).max(3), business: z.literal(true), testAcknowledged: z.literal(true) }),
 z.object({ action: z.literal('sync'), licenseId: z.string().uuid() }),
]);
const reply = (body: unknown, status=200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type':'application/json' } });
class ProviderError extends Error { constructor(public status: number, public details: string) { super('PayPal request failed'); } }
async function paypal(path: string, init: RequestInit = {}) {
 const key=Deno.env.get('LOVABLE_API_KEY'), connection=Deno.env.get('PAYPAL_API_KEY');if(!key||!connection)throw new Error('Payment connection is not configured');
 const res=await fetch('https://connector-gateway.lovable.dev/paypal'+path,{...init,headers:{Authorization:`Bearer ${key}`,'X-Connection-Api-Key':connection,'Content-Type':'application/json',Accept:'application/json',...init.headers}});
 if(!res.ok){const body=await res.text();console.error('PayPal failure',res.status,body);throw new ProviderError(res.status,body)}return res.json();
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:corsHeaders});
 if(req.method!=='POST')return reply({error:'Method not allowed'},405);
 try {
  const origin=req.headers.get('Origin') || 'https://balkoneditor.de';
  const allowedOrigins=['https://balkoneditor.de','https://www.balkoneditor.de','http://localhost:8080','https://id-preview--7101730c-84b7-4cda-aea0-f9ef20e90f53.lovable.app','https://7101730c-84b7-4cda-aea0-f9ef20e90f53.lovableproject.com'];
  if(!allowedOrigins.includes(origin))return reply({error:'Invalid checkout origin'},400);
  const token=req.headers.get('Authorization')?.replace(/^Bearer\s+/i,'');if(!token)return reply({error:'Sign in required'},401);
  const url=Deno.env.get('SUPABASE_URL')!, anon=Deno.env.get('SUPABASE_ANON_KEY')!;
  const auth=createClient(url,anon);const {data:{user},error:authError}=await auth.auth.getUser(token);if(authError||!user)return reply({error:'Sign in required'},401);
  const parsed=schema.safeParse(await req.json());if(!parsed.success)return reply({error:'Invalid request',details:parsed.error.flatten()},400);const input=parsed.data;
  const admin=createClient(url,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  if(input.action==='sync') {
   const {data:license,error}=await admin.from('licenses').select('*').eq('id',input.licenseId).eq('user_id',user.id).eq('environment','sandbox').single();if(error||!license)return reply({error:'License not found'},404);
   if(!license.provider_subscription_id)return reply({status:'pending'});
   const sub=await paypal('/v1/billing/subscriptions/'+encodeURIComponent(license.provider_subscription_id));
   const expectedPlan=paypalPlans[license.plan as keyof typeof paypalPlans]?.[license.renewal as 'end'|'monthly'];
   if(sub.plan_id!==expectedPlan||sub.custom_id!==license.id)return reply({error:'Subscription verification failed'},409);
   const status=({ACTIVE:'active',CANCELLED:'cancelled',EXPIRED:'expired',SUSPENDED:'pending'} as Record<string,string>)[sub.status]??'pending';
   const {error:saveError}=await admin.from('licenses').update({status}).eq('id',license.id).eq('user_id',user.id);if(saveError)throw saveError;
   return reply({status,environment:'sandbox'});
  }
  let domains: string[];try{domains=normalizeLicenseDomains(input.domains)}catch(error){return reply({error:error instanceof Error?error.message:'Invalid domains'},400)}
  const {data:profile,error:profileError}=await admin.from('profiles').select('company_name').eq('id',user.id).single();if(profileError||!profile?.company_name)return reply({error:'Please save your company profile first'},400);
  const {data:existing}=await admin.from('licenses').select('*').eq('id',input.requestId).eq('user_id',user.id).maybeSingle();
  if(existing&&(existing.plan!==input.plan||existing.renewal!==input.renewal||JSON.stringify(existing.domains)!==JSON.stringify(domains)))return reply({error:'Retry does not match the original selection'},409);
  let license=existing;
  if(!license){const {data,error}=await admin.from('licenses').insert({id:input.requestId,user_id:user.id,plan:input.plan,renewal:input.renewal,billing_country:'DE',domains,environment:'sandbox'}).select('*').single();if(error)throw error;license=data;}
  if(license.approval_url)return reply({approvalUrl:license.approval_url,licenseId:license.id,environment:'sandbox'});
  // Only sandbox plan IDs exist. No live activation or manufacturing access is granted.
  const subscription=await paypal('/v1/billing/subscriptions',{method:'POST',headers:{'PayPal-Request-Id':license.id},body:JSON.stringify({plan_id:paypalPlans[input.plan][input.renewal],custom_id:license.id,application_context:{brand_name:'Balkoneditor by Mr.Ermin',user_action:'SUBSCRIBE_NOW',return_url:`${origin}/kunden?license=${license.id}`,cancel_url:`${origin}/lizenz?cancelled=1`}})});
  const approvalUrl=subscription.links?.find((l:{rel:string;href:string})=>l.rel==='approve')?.href;
  if(!approvalUrl||new URL(approvalUrl).hostname!=='www.sandbox.paypal.com')throw new Error('PayPal returned no valid sandbox approval link');
  const {error:saveError}=await admin.from('licenses').update({provider_subscription_id:subscription.id,approval_url:approvalUrl}).eq('id',license.id).eq('user_id',user.id);if(saveError)throw saveError;
  return reply({approvalUrl,licenseId:license.id,environment:'sandbox',monthlyEur:monthlyEur[input.plan]});
 }catch(error){if(error instanceof ProviderError)return reply({error:error.message,status:error.status,details:error.details},error.status);if(error instanceof SyntaxError)return reply({error:'Invalid JSON'},400);console.error(error instanceof Error?error.message:'Payment failed');return reply({error:'Payment could not be prepared. Please try again.'},500)}
});
