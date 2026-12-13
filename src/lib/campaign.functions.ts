import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';

export const campaignRowSchema = z.object({
  partner_id: z.string().nullable(), partner_name: z.string(), partner_code: z.string().nullable(),
  source: z.enum(['meta', 'tiktok', 'direct']), visits: z.number(), signups: z.number(), exits: z.number(), pending: z.number(),
});
export type CampaignRow = z.infer<typeof campaignRowSchema>;
const input = z.object({ day: z.iso.date(), admin: z.boolean() });
export const getCampaignReport = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => input.parse(value))
  .handler(async ({ context, data }) => {
    const result = await context.supabase.rpc('campaign_report', { _day: data.day, _admin: data.admin });
    if (result.error) throw new Error('Não foi possível carregar as visitas ou não tens permissão para este relatório.');
    return campaignRowSchema.array().parse(result.data);
  });