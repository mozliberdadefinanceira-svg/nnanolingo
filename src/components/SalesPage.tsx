import { Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ArrowRight, Check, Clock3, Mic, Headphones, TrendingUp, ShieldCheck, Globe2, Film, Briefcase, Plane } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Mascot } from '@/components/Mentor';
import { salesPricesQuery } from '@/lib/sales.functions';
import { dailyPrice, salesAuthSearch, yearCountdown } from '@/lib/sales';
import { PAID_PLANS, PLAN_BENEFITS, PLAN_LABEL, PROMOTIONAL_NOTICE, ADVANCED_NOTICE } from '@/lib/plans';

const SALES_PLAN = {
  basic: { tag: '', desc: 'A base para começar a falar com confiança.', perks: ['3 meses de acesso a todas as classes', '10 Lilas para o Teacher Nano', 'Certificado oficial ao concluir o nível elegível'], renew: 'Para continuar depois dos 3 meses, renove ou faça upgrade.', cta: 'Começar com o Básico' },
  advanced: { tag: 'A experiência completa', desc: 'Do primeiro passo às conversas e aos filmes sem legendas.', perks: ['6 meses de acesso a todas as classes', '30 Lilas para o Teacher Nano', 'Certificado oficial ao concluir o nível elegível'], renew: ADVANCED_NOTICE, cta: 'Quero o acesso completo' },
  premium: { tag: '1 ano · curso inteiro', desc: 'Um ano inteiro para estudar o curso até terminar.', perks: ['1 ano de acesso a todas as classes', '80 Lilas para o Teacher Nano', 'Certificado oficial ao concluir o nível elegível'], renew: 'Um único pagamento por ano. Ao completar um ano, renove para continuar.', cta: 'Quero o ano inteiro' },
} as const;
import { cleanCode, REFERRAL_KEY } from '@/lib/referral';

function Wave({ tone }: { tone: 'welcome' | 'learn' | 'pricing' }) {
  return <svg className={`sales-wave sales-wave-${tone}`} viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true"><path className="sales-wave-back" d="M0 35 C180 -45 340 125 580 48 S970 -30 1160 35 S1350 100 1440 25 V110 H0Z"/><path className="sales-wave-front" d="M0 76 C200 -5 355 145 620 82 S950 18 1140 73 S1335 120 1440 64 V110 H0Z"/></svg>;
}
export function SalesPage({ refCode, videoSrc, posterSrc }: { refCode?: string | undefined; videoSrc?: string | undefined; posterSrc?: string | undefined }) {
  const { data: prices } = useSuspenseQuery(salesPricesQuery);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  useEffect(() => { const code = cleanCode(refCode); if (code) localStorage.setItem(REFERRAL_KEY, code); }, [refCode]);
  const countdown = now === null ? null : yearCountdown(now);
  const expired = countdown?.expired ?? false;
  const signup = salesAuthSearch(refCode, 'signup');
  const login = salesAuthSearch(refCode, 'login');
  const cta = (label = 'Criar conta grátis', variant: 'primary' | 'soft' = 'primary') => <Button asChild className={`sales-cta ${variant === 'soft' ? 'sales-cta-soft' : ''}`}><Link to="/auth" search={signup}>{label}<ArrowRight aria-hidden="true" /></Link></Button>;
  const clock = (compact = false) => !expired && <div className={compact ? 'sales-clock compact' : 'sales-clock'} aria-label="Tempo até 2027">{countdown ? <>{[[countdown.days,'dias'],[countdown.hours,'horas'],[countdown.minutes,'min']].map(([value,label]) => <span key={label}><b>{String(value).padStart(2,'0')}</b><small>{label}</small></span>)}</> : <span>Até 1 de janeiro de 2027</span>}</div>;
  return <><main className="sales-page">
    <section className="sales-hero">
      <video className="sales-film" autoPlay muted loop playsInline preload="metadata" poster={posterSrc} src={videoSrc} aria-hidden="true" />
      <div className="sales-film-shade" />
      <header className="sales-nav sales-container"><Link to="/" search={refCode ? { ref: refCode } : {}} className="sales-logo"><Mascot crop="avatar" className="h-11 w-11"/><span>NanoLingo</span></Link><Button asChild variant="ghost" className="sales-login"><Link to="/auth" search={login}>Entrar <ArrowRight className="size-4"/></Link></Button></header>
      <div className="sales-container sales-hero-inner">
        <div className="sales-year-label"><span className="sales-live-dot"/>{expired ? 'O teu próximo capítulo começa agora' : 'Um novo ano. Uma nova versão de você.'}</div>
        <h1>{expired ? <>2027 começou.<br/>Comece a falar <em>inglês.</em></> : <>Entre em <em>2027</em><br/>falando inglês.</>}</h1>
        <p className="sales-hero-copy">Não deixe o inglês para mais um ano.<br className="hidden sm:block"/> Comece grátis e dê os primeiros passos com a sua voz — 5 minutos por dia, no seu ritmo.</p>
        {!expired && <div className="sales-countdown-wrap"><p><Clock3 className="size-4"/> Seu primeiro passo antes da virada</p>{clock()}</div>}
        <div className="sales-hero-actions">{cta()}<Button asChild variant="ghost" className="sales-login"><Link to="/auth" search={login}>Já tenho conta · Entrar</Link></Button></div>
        <p className="sales-free-note"><ShieldCheck className="size-4"/> Comece grátis, sem cartão. Sem pressão.</p>
        <div className="sales-life-tags"><span><Plane/>Viajar com confiança</span><span><Briefcase/>Novas oportunidades</span><span><Film/>Filmes sem legendas</span></div>
      </div>
      <Wave tone="welcome"/>
    </section>
    <section className="sales-welcome">
      <div className="sales-container sales-welcome-grid">
        <div className="sales-mascot-stage"><div className="sales-hello">Olá! <span>Vamos aprender juntos?</span></div><Mascot crop="full" celebrating className="sales-waving-mascot"/><p>Seu companheiro em cada conquista.</p></div>
        <div><p className="sales-eyebrow">PRAZER, NANO LINGO. NANO PASSOS, GRANDES CONQUISTAS.</p><h2>O seu inglês começa<br/>com um <em>“Hello”.</em></h2><p className="sales-section-copy">Conheça o <strong>NanoLingo</strong>: um app para aprender inglês americano falando. Você ouve, repete e pratica conversas da vida real, com alguém ao seu lado em cada passo.</p><div className="sales-stats"><div><b>10</b><span>classes</span></div><div><b>60</b><span>temas da vida real</span></div><div><Mic/><span>prática por voz</span></div></div>{cta('Quero dar o primeiro passo')}</div>
      </div>
      <Wave tone="learn"/>
    </section>
    <section className="sales-learn">
      <div className="sales-container"><div className="sales-learn-heading"><div><p className="sales-eyebrow">MENOS PRESSÃO. MAIS CONVERSA.</p><h2>5 minutos por dia.<br/><em>Um mundo de possibilidades.</em></h2></div><p>Não precisa saber tudo para começar.<br/>Aprenda sem preocupação, no seu ritmo,<br/>do início ao avançado.</p></div>
        <div className="sales-steps">{[{icon:Globe2,title:'Escolha o seu tema',text:'Do primeiro “Olá” a uma conversa no restaurante. Comece no nível certo para você.'},{icon:Headphones,title:'Ouça. Repita. Fale.',text:'Áudios, prática com a sua voz e frases que você pode usar fora da aula.'},{icon:TrendingUp,title:'Veja cada conquista',text:'Lições curtas, jogos e revisão. Um pequeno passo hoje, mais confiança amanhã.'}].map((step,i)=><article key={step.title}><div className="sales-step-top"><step.icon/><span>0{i+1}</span></div><h3>{step.title}</h3><p>{step.text}</p></article>)}</div>
        <div className="sales-learning-path"><span>Iniciante</span><div/><span>Intermediário</span><div/><span>Avançado</span></div><div className="sales-center-cta">{cta('Começar agora, de graça')}</div>
      </div><Wave tone="pricing"/>
    </section>
    <section className="sales-pricing"><div className="sales-container">
      {!expired && <div className="sales-urgency"><div><span>PREÇOS PROMOCIONAIS DE LANÇAMENTO</span><b>Até 31 de dezembro de 2026</b></div>{clock(true)}</div>}
      <div className="sales-pricing-heading"><p className="sales-eyebrow">UM PEQUENO INVESTIMENTO. UM NOVO HORIZONTE.</p><h2>Seu inglês merece<br/><em>esse primeiro passo.</em></h2><p>Comece grátis. Quando estiver pronto, escolha seu caminho.</p></div>
      <p className="mb-5 text-sm font-semibold">{PROMOTIONAL_NOTICE}</p>
      <div className="sales-plan-grid">{PAID_PLANS.map(plan => {
        const mz = prices?.mz[plan] ?? ''; const br = prices?.br[plan] ?? '';
        const mzDaily = dailyPrice(mz, PLAN_BENEFITS[plan].months); const brDaily = dailyPrice(br, PLAN_BENEFITS[plan].months);
        const fmt = (n:number) => n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
        return <article key={plan} className={`sales-plan ${plan === 'advanced' ? 'sales-plan-featured' : ''}`}>
          <div className="sales-plan-title"><h3>{PLAN_LABEL[plan]}</h3>{SALES_PLAN[plan].tag && <span>{SALES_PLAN[plan].tag}</span>}</div>
          <p className="sales-plan-desc">{SALES_PLAN[plan].desc}</p>
          {mzDaily !== null || brDaily !== null ? <><div className="sales-price">{mzDaily !== null && <p><b>{fmt(mzDaily)}</b> MT <small>/ dia</small></p>}{brDaily !== null && <p className="sales-price-br">R$ <b>{fmt(brDaily)}</b> <small>/ dia no Brasil</small></p>}</div><p className="sales-total">{mzDaily !== null && `${mz} MT`}{mzDaily !== null && brDaily !== null && ' · '}{brDaily !== null && `R$ ${fmt(Number(br.replace(',','.')))}`}<span>Pagamento por comprovante · {PLAN_BENEFITS[plan].months} meses de acesso</span></p></> : <p className="sales-price-unavailable">Preços disponíveis ao criar sua conta.</p>}
          <ul>{SALES_PLAN[plan].perks.map(item=><li key={item}><Check/>{item}</li>)}</ul>
          <p className="sales-plan-renew">{SALES_PLAN[plan].renew}</p>{cta(SALES_PLAN[plan].cta, plan === 'advanced' ? 'primary' : 'soft')}
        </article>;
      })}</div>
      <div className="sales-lifetime"><ShieldCheck/><h3>Você paga uma vez.<br className="sm:hidden"/> O inglês fica com você para a vida inteira.</h3><p>O Básico dura 3 meses, o Avançado 6 meses e o Prémio 1 ano. O conhecimento que você conquista continua com você.</p></div>
      <div className="sales-last-call"><h2>{expired ? '2027 começou. E você?' : 'O próximo ano começa com você.'}</h2><p>Seu primeiro “Hello” pode ser hoje.</p>{cta()}<p>Comece grátis, sem cartão</p><Button asChild variant="link"><Link to="/auth" search={login}>Já tem conta? Entrar</Link></Button></div>
    </div></section>
    <footer className="sales-footer sales-container"><span className="font-display text-xl font-bold">NanoLingo</span><p>Inglês americano. Sua voz. Seu ritmo.</p><span>© {now ? new Date(now).getUTCFullYear() : 2026} NanoLingo</span></footer>
  </main></>;
}
