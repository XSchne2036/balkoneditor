export const MAX_LICENSE_DOMAINS = 3;
export function normalizeLicenseDomains(values: string[]): string[] {
 const domains=values.map(value=>value.trim().toLowerCase()).filter(Boolean).map(value=>{
  const url=new URL(value.includes('://')?value:`https://${value}`);
  if(!['https:','http:'].includes(url.protocol)||url.username||url.password||url.port||url.search||url.hash||url.pathname!=='/')throw new Error('Enter domain names only, without paths, ports or query parameters.');
  const host=url.hostname.replace(/^www\./,'');
  if(host.length>253||!host.includes('.')||!host.split('.').every(label=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))||/^\d+(\.\d+){3}$/.test(host))throw new Error('Enter a valid public domain name.');
  return host;
 });
 const unique=[...new Set(domains)];
 if(!unique.length||unique.length>MAX_LICENSE_DOMAINS)throw new Error('Specify between one and three domains.');
 return unique;
}
