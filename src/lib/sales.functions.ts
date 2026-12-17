import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { queryOptions } from '@tanstack/react-query';
import { readPaymentSettings } from './payments';

export const getSalesPrices = createServerFn({ method: 'GET' }).handler(async () => {
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'] ?? import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY'];
  if (!url || !key) return null;
  const client = createClient(url, key, { auth: { persistSession: false }, global: { fetch: (input, init) => {
    const headers = new Headers(init?.headers);
    if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
    headers.set('apikey', key);
    return fetch(input, { ...init, headers });
  } } });
  const { data, error } = await Promise.resolve(client.rpc('sales_plan_prices')).catch(() => ({ data: null, error: true }));
  if (error) return null;
  const settings = readPaymentSettings(data);
  // Public page exposes prices only, never payment account details.
  return { mz: { basic: settings.mz.basic, advanced: settings.mz.advanced, premium: settings.mz.premium }, br: { basic: settings.br.basic, advanced: settings.br.advanced, premium: settings.br.premium } };
});
export const salesPricesQuery = queryOptions({ queryKey: ['sales-prices'], queryFn: () => getSalesPrices(), staleTime: 60000, refetchInterval: 60000 });
