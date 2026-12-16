import { z } from 'zod';

export const MODEL_SETUP_EUROS = 490;
export const MODEL_INTEGRATION_DAYS = 14;
export const SUPPORT_WHATSAPP = '4917641661893';
export const modelRequestSchema = z.object({
  company_name: z.string().trim().min(1).max(120),
  contact_name: z.string().trim().min(1).max(120),
  contact_email: z.string().trim().email().max(254),
  contact_phone: z.string().trim().min(5).max(40),
  download_url: z.string().trim().max(2000).url().refine(value => {
    try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password; } catch { return false; }
  }),
  notes: z.string().trim().max(2000),
});
export type ModelRequestInput = z.infer<typeof modelRequestSchema>;
export function modelRequestWhatsApp(id: string, input: ModelRequestInput) {
  const message = `Anfrage zur Geländer-Einbindung\nAnfrage: ${id}\nFirma: ${input.company_name}\nKontakt: ${input.contact_name}\nE-Mail: ${input.contact_email}\nTelefon: ${input.contact_phone}\nDownload: ${input.download_url}\nHinweise: ${input.notes || '—'}\nEinrichtungspauschale: ${MODEL_SETUP_EUROS} €\nEinbindung binnen ${MODEL_INTEGRATION_DAYS} Tagen\nBitte zur Einbindung Kontakt aufnehmen.`;
  return `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(message)}`;
}