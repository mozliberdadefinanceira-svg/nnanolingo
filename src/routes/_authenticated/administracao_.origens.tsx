import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AdminTabs } from '@/components/AdminTabs';
import { CampaignLinks, CampaignReport } from '@/components/CampaignReport';
import { campaignQuery } from '@/lib/campaign-query';

export const Route = createFileRoute('/_authenticated/administracao_/origens')({
  head: () => ({ meta: [
    { title: 'Origens dos anúncios — NanoLingo' },
    { name: 'description', content: 'Relatório privado de visitas e cadastros por Meta, TikTok e parceiro no NanoLingo.' },
    { property: 'og:title', content: 'Origens dos anúncios — NanoLingo' },
    { property: 'og:description', content: 'Visitas e cadastros dos anúncios próprios e parceiros NanoLingo.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex, nofollow' },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(campaignQuery(true)),
  pendingComponent: () => <p role="status" className="p-8">A carregar visitas…</p>,
  errorComponent: () => <main className="mx-auto max-w-lg space-y-4 p-8"><h1 className="font-display text-2xl">Origens dos anúncios</h1><p role="alert">Este relatório exige acesso de administrador e ligação à internet.</p><Button asChild variant="outline"><Link to="/definicoes">Voltar</Link></Button></main>,
  component: Page,
});
function Page() {
  return <main className="mx-auto max-w-5xl space-y-7 p-5 sm:p-8"><header className="flex flex-wrap items-center justify-between gap-3"><h1 className="font-display text-3xl font-bold">Origens dos anúncios</h1><Button asChild variant="outline"><Link to="/definicoes"><ArrowLeft />Aplicativo</Link></Button></header><AdminTabs active="traffic" /><CampaignLinks /><CampaignReport admin /></main>;
}