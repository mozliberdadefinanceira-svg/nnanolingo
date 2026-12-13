import { useState } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Check, Copy, RefreshCw } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { campaignLink, maputoDay, SOURCE_LABELS, type CampaignSource } from '@/lib/campaign-attribution';
import { campaignQuery } from '@/lib/campaign-query';
import type { CampaignRow } from '@/lib/campaign.functions';

export function CampaignLinks({ code }: { code?: string | null }) {
  const [copied, setCopied] = useState('');
  const [error, setError] = useState('');
  async function copy(source: 'meta' | 'tiktok') {
    try { await navigator.clipboard.writeText(campaignLink(source, code)); setCopied(source); setError(''); setTimeout(() => setCopied(''), 1800); }
    catch { setError('Não foi possível copiar. Seleciona o link para o copiar.'); }
  }
  return <section className="space-y-3" aria-label="Links dos anúncios">
    <h2 className="font-display text-xl font-bold">Links dos anúncios</h2>
    {(['meta', 'tiktok'] as const).map(source => <div key={source} className="flex flex-wrap items-end gap-2">
      <label className="min-w-0 flex-1 text-sm font-semibold">{SOURCE_LABELS[source]}<Input aria-label={`Link ${source}`} className="mt-1 text-xs" readOnly value={campaignLink(source, code)} onFocus={e => e.target.select()} /></label>
      <Button variant="outline" onClick={() => void copy(source)} aria-label={`Copiar link ${source}`}>{copied === source ? <Check /> : <Copy />}{copied === source ? 'Copiado' : 'Copiar'}</Button>
    </div>)}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </section>;
}
const SOURCES: CampaignSource[] = ['meta', 'tiktok', 'direct'];
function Totals({ rows, title }: { rows: CampaignRow[]; title: string }) {
  return <section className="border-t border-border py-5"><h3 className="mb-3 font-display text-xl font-bold">{title}</h3>
    <div className="overflow-x-auto"><table className="w-full min-w-[570px] text-left text-sm"><thead className="bg-muted"><tr>{['Origem', 'Entraram', 'Criaram conta', 'Saíram sem conta', 'Em aberto'].map(label => <th scope="col" key={label} className="p-3">{label}</th>)}</tr></thead><tbody>
      {SOURCES.map(source => { const row = rows.find(r => r.source === source); return <tr key={source} className="border-b border-border"><th scope="row" className="p-3 font-semibold">{SOURCE_LABELS[source]}</th>{[row?.visits ?? 0, row?.signups ?? 0, row?.exits ?? 0, row?.pending ?? 0].map((n, i) => <td className="p-3 font-mono text-base font-bold" key={i}>{n}</td>)}</tr>; })}
    </tbody></table></div>
  </section>;
}
export function CampaignReport({ admin = false }: { admin?: boolean }) {
  const [day, setDay] = useState(maputoDay());
  const { data, isFetching, refetch, error } = useSuspenseQuery(campaignQuery(admin, day));
  const groups = Array.from(new Set(data.filter(r => r.partner_id).map(r => r.partner_id)));
  return <section aria-label="Visitas por origem" className="space-y-4">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="font-display text-2xl font-bold">Visitas e cadastros</h2><p className="text-xs text-muted-foreground">Dia da entrada · Hora de Moçambique (UTC+2)</p></div>
      <div className="flex items-end gap-2"><label className="text-sm font-semibold">Dia<Input type="date" aria-label="Dia das visitas" value={day} max={maputoDay()} onChange={e => { if (/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) setDay(e.target.value); }} /></label><Button variant="outline" size="icon" title="Atualizar visitas" aria-label="Atualizar visitas" onClick={() => void refetch()} disabled={isFetching}><RefreshCw className={isFetching ? 'animate-spin' : ''} /></Button></div>
    </div>
    {error && <p role="alert" className="text-sm text-destructive">{error.message}</p>}
    {admin ? <><Totals rows={data.filter(r => !r.partner_id)} title="Anúncios próprios" />{groups.map(id => { const rows = data.filter(r => r.partner_id === id); const first = rows[0]; return <Totals key={id} rows={rows} title={`${first?.partner_name ?? 'Parceiro'} · ${first?.partner_code ?? ''}`} />; })}</> : <Totals rows={data} title="Os teus links" />}
    <p className="text-xs text-muted-foreground">Saídas sem conta: página fechada ou 30 minutos sem atividade. Em aberto: visitas ainda sem cadastro nem saída confirmada. Visitas são sessões, não pessoas únicas; recarregar não duplica a sessão. Os números começam nesta atualização e não representam pagamentos.</p>
  </section>;
}