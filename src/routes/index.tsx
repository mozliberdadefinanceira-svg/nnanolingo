import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getClassVoice } from "@/lib/class-voice.functions";
import { LEVEL_EXAMS, isExamLevel } from "@/lib/level-exam";
import { assetUrl } from "@/lib/asset-url";
import { createFileRoute, Link } from "@tanstack/react-router";
import { signedInUserId } from "@/lib/cloud-sync";
import { localAccountId, subscribeAccount } from "@/lib/local-account";
import { formatSpoken } from "@/lib/warmth";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ChevronDown, Flame, GraduationCap, Lock, Play, RotateCcw, Trophy, Volume2, X } from "lucide-react";
import { Shell, Dot } from "@/components/Shell";
import { WordVisual } from "@/components/WordVisual";
import { LEVELS, levelWords, ptOf, gradeName, topicLabel } from "@/lib/content";
import { useProgress, update, readProgress, spokenToday, levelUnlocked, levelAccessible, topicUnlocked, nextLearningTopic, levelMastery, statusOf, checkpointTopics, checkpointUnlocked, checkpointDone, examDone, advanceExamClass, type Checkpoint } from "@/lib/progress";
import { PROMOTIONAL_NOTICE, startLevelNumber } from "@/lib/plans";
import { LEVEL_BANDS, bandOf } from "@/lib/level-bands";
import { dailyLearningWords } from "@/lib/progress";
import { grantedLesson } from "@/lib/student-controls";
import { useLessonAccess } from "@/lib/lesson-access-query";
import { ClipboardCheck } from "lucide-react";
import { dismissWarmup, warmupDue } from "@/lib/personal";
import { pronunciationGuide } from "@/lib/pronunciation";
import { speak } from "@/lib/speech";
import { Mentor } from "@/components/Mentor";
import { Greeting } from "@/components/Greeting";
import { mentorLine } from "@/lib/mentor";
import { AudioInstruction } from "@/components/AudioInstruction";
import { Button } from "@/components/ui/button";
import { LaunchOfferBanner } from "@/components/LaunchOfferModal";
import { WhatsAppShare } from "@/components/WhatsAppShare";
import { StartLessonButton } from "@/components/InstallApp";
import { hasSkillTracks } from "@/lib/skills";
import { homeOpened, openHome } from "@/lib/home-start";

import { SalesPage } from "@/components/SalesPage";
import { salesPricesQuery } from "@/lib/sales.functions";
import { cleanCode } from "@/lib/referral";
import { loadCurriculumVoices } from "@/lib/voice-audio";
import salesVideo from "@/assets/nanolingo-life.mp4.asset.json";
import salesPoster from "@/assets/nanolingo-life-poster.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "NanoLingo — Do zero à conversa em inglês" },
    { name: "description", content: `Aprende inglês americano com ${LEVELS.length} classes e ${LEVELS.reduce((sum, level) => sum + level.topics.length, 0)} temas por voz, da primeira palavra à comunicação avançada.` },
    { property: "og:title", content: "NanoLingo — Do zero à conversa em inglês" },
    { property: "og:description", content: "Aprende inglês americano com a tua voz e chega às conversas e aos filmes." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  validateSearch: (search: Record<string, unknown>): { ref?: string } => { const ref = cleanCode(typeof search["ref"] === "string" ? search["ref"] : ""); return ref ? { ref } : {}; },
  // The device account lives in browser storage; deciding on the server would flash the sales page.
  ssr: false,
  pendingComponent: () => <main className="grid min-h-dvh place-items-center bg-background font-display text-3xl font-bold text-primary">NanoLingo</main>,
  beforeLoad: async () => ({ learnerId: typeof window === "undefined" ? null : await signedInUserId() }),
  // The learner home plays lesson words, so it waits for the recordings catalog behind the splash; the sales page does not.
  loader: ({ context }) => context.learnerId ? loadCurriculumVoices().then(() => null) : context.queryClient.ensureQueryData(salesPricesQuery),
  errorComponent: () => <div className="p-8 text-center">Não foi possível abrir a página. Atualize para tentar novamente.</div>,
  notFoundComponent: () => <div className="p-8 text-center">Página não encontrada.</div>,
  component: Entry,
});

function Entry() {
  const { learnerId } = Route.useRouteContext();
  const { ref } = Route.useSearch();
  const deviceId = useSyncExternalStore(subscribeAccount, localAccountId, () => null);
  return (learnerId ?? deviceId) ? <Home /> : <SalesPage refCode={ref} videoSrc={assetUrl(salesVideo.url)} posterSrc={assetUrl(salesPoster.url)} />;
}

function Home() {
  const p = useProgress();
  const { data: access, isPending: accessPending } = useLessonAccess();
  const [showWarmup, setShowWarmup] = useState(false);
  const [showClasses, setShowClasses] = useState(false);
  useEffect(() => {
    const q = readProgress();
    setShowWarmup((q.topicsDone.length > 0 || Object.keys(q.words).length > 0) && warmupDue());
  }, []);
  const current = nextLearningTopic(p);
  const startLevel = startLevelNumber(p.profile?.level);
  const examCleared = (n: number) => n === 1 || isExamLevel(n) ? (p.defensesPassed ?? []).includes(n) : p.examsPassed.includes(n);
  const nextExam = LEVELS.find((l) => l.n >= startLevel && levelUnlocked(p, l.n) && !examCleared(l.n))?.n;
  const pendingExercise = LEVELS.filter(l=>l.n<=16&&levelUnlocked(p,l.n)).flatMap(l=>(["meio","final"] as Checkpoint[]).map(part=>({n:l.n,part}))).find(x=>checkpointUnlocked(p,x.n,x.part)&&!checkpointDone(p,x.n,x.part));
  const pendingTeacher = !access?.isAdmin && nextExam && checkpointDone(p, nextExam, "final") && !examCleared(nextExam) ? nextExam : null;
  const pendingDefense = nextExam === 1 && examDone(p,1) && !(p.defensesPassed??[]).includes(1);
  const activeLevel = current ? LEVELS.find((l) => l.topics.some((t) => t.id === current.id))?.n : nextExam;
  const firstLesson = p.topicsDone.length === 0 && Object.keys(p.words).length === 0;
  const review = Object.entries(p.words).filter(([, s]) => s.status === "red").length;
  const finished = !current && !nextExam;
  const here = activeLevel ?? 10;
  const advanceClass = advanceExamClass(p);

  // First visit: only the start button, with nothing to scroll. Tapping it once (even if the lesson is
  // then cancelled) opens the full home and its tabs for good.
  if (firstLesson && current && !accessPending && !access?.isAdmin && !homeOpened(p)) return (
    <Shell guide={false} nav={false} payments="status">
      <LaunchOfferBanner />
      <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
        <div>
          <h1 className="font-display text-4xl font-bold text-primary">NanoLingo</h1>
          <p className="text-sm font-semibold text-muted-foreground">Do zero à vida real · inglês americano</p>
        </div>
        <Mentor crop="half" />
        <StartLessonButton id={current.id} onStart={() => update(openHome)} className="h-auto w-full whitespace-normal rounded-3xl py-7 font-display text-2xl font-extrabold shadow-lg ring-4 ring-primary/25 animate-pulse motion-reduce:animate-none [animation-duration:2.5s] active:scale-95">
          <Play className="size-8! fill-current" /> Começar a aprender
        </StartLessonButton>
        <p className="text-sm text-muted-foreground">{current.emoji} {topicLabel(current)} · ~5 min</p>
      </div>
    </Shell>
  );

  return (
    <Shell>
      <LaunchOfferBanner />
      {p.profile && <p className="mb-4 rounded-2xl bg-secondary p-3 text-sm">{PROMOTIONAL_NOTICE}</p>}
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-bold text-primary">NanoLingo</h1>
          <p className="text-xs font-semibold text-muted-foreground">Do zero à vida real · inglês americano</p>
        </div>
        <div className="flex items-center gap-2 text-sm font-bold">
          <span className="rounded-full bg-accent/15 px-3 py-1">🔥 {p.streakDays}</span>
          <WhatsAppShare compact />
          <span className="rounded-full bg-secondary px-3 py-1">⭐ {p.xp} XP</span>
        </div>
      </header>

      <section className="mb-5 border-y-2 border-primary/30 py-4">
        <p className="text-sm font-bold text-primary">{firstLesson ? "Comece por aqui" : `Classe ${activeLevel ?? 10} · O teu próximo passo`}</p>
        <h2 className="mt-1 font-display text-2xl font-bold leading-tight">
          {pendingExercise ? `Exercício ${pendingExercise.part === "meio" ? 1 : 2}` : pendingDefense ? "Hora da defesa!" : pendingTeacher ? "Encontro com o professor" : current ? `${current.emoji} ${topicLabel(current)}` : finished ? "Trilha concluída!" : "Hora do exame!"}
        </h2>
        <p className="mt-1 text-sm opacity-90">
          {current ? `${current.words.length} expressões + objetos pessoais · ~5 min` : finished ? "Já tens as ferramentas para continuar a praticar com o mundo real." : "Mostra o que aprendeste e abre a próxima etapa."}
          {review > 0 && ` · ${review} para rever`}
        </p>
        {pendingExercise ? <Link to="/avaliacao/$level/$part" params={{level:String(pendingExercise.n),part:pendingExercise.part}} className="mt-4 block font-bold text-primary">Começar exercício →</Link> : pendingDefense ? <Link to="/defesa/$level" params={{level:"1"}} className="mt-4 block font-bold text-primary">Começar defesa →</Link> : pendingTeacher ? <Link to="/professor/$level" params={{ level: String(pendingTeacher) }} className="mt-4 block font-bold text-primary">Encontrar o professor →</Link> : current ? (
          <StartLessonButton id={current.id} className="mt-4 h-auto w-full whitespace-normal rounded-3xl py-6 font-display text-xl font-extrabold shadow-lg ring-4 ring-primary/25 animate-pulse motion-reduce:animate-none [animation-duration:2.5s] active:scale-95">
            <Play className="size-7! fill-current" /> {firstLesson ? "Começar minha 1ª lição" : "Continuar a próxima lição"}
          </StartLessonButton>
        ) : finished ? (
          <Link to="/jogos" className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-card px-5 py-3 font-bold text-primary">
            <Play className="h-5 w-5" /> Praticar nos jogos
          </Link>
        ) : (
          <Link to="/exame/$level" params={{ level: String(nextExam) }} className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-card px-5 py-3 font-bold text-primary">
            <Trophy className="h-5 w-5" /> Ir ao exame
          </Link>
        )}
        {advanceClass !== null && !pendingExercise && (
          <Link to="/exame/$level" params={{ level: String(advanceClass) }} search={{ avancar: true }} className="mt-3 flex items-center justify-center gap-2 rounded-2xl border-2 border-primary/40 py-3 text-sm font-bold text-primary">
            <Trophy className="h-4 w-4" /> Já sabes isto? Faz o exame e avança
          </Link>
        )}
      </section>

      {p.streakDays >= 2 && p.streakCelebrated !== p.streakDays ? (() => { const line = mentorLine("streak", p.streakDays); return (
        <div role="status" className="mb-4 border-y border-accent/40 py-4 text-center">
          <Mentor crop="half" celebrating message={`🔥 ${p.streakDays} ${line.pt}`} say={`${p.streakDays} ${line.pt}`} />
          <Button onClick={() => update((q) => ({ ...q, streakCelebrated: q.streakDays }))} className="mt-2 w-full">Obrigado, NanoLingo!</Button>
        </div>); })() : <Greeting />}

      <div className="mb-6 flex items-center gap-3 border-y border-accent/30 py-4">
        <span className="text-3xl">🎙️</span>
        <span className="flex-1"><b className="block font-display text-lg">{formatSpoken(spokenToday(p))} a falar inglês hoje</b>
          <span className="text-sm text-muted-foreground">{spokenToday(p) > 0 ? "Que orgulho! Cada segundo em voz alta conta." : "Diz a primeira palavra do dia — estamos contigo."}</span></span>
      </div>

      {review > 0 && (
        <Link to="/revisao" className="mb-8 flex items-center gap-3 rounded-3xl border-2 border-destructive/40 bg-card p-4">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-destructive/10 text-destructive"><RotateCcw className="h-5 w-5" /></span>
          <span className="flex-1"><b className="block font-display text-lg">Limpar erros</b><span className="text-sm text-muted-foreground">{review} {review === 1 ? "palavra" : "palavras"} para rever hoje · erros e revisão espaçada</span></span>
          <Play className="h-5 w-5 text-primary" />
        </Link>
      )}

      <Link to="/dialogos" className="mb-8 flex items-center gap-3 rounded-3xl border-2 border-primary/30 bg-card p-4">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-2xl">💬</span>
        <span className="flex-1"><b className="block font-display text-lg">Modo Diálogo</b><span className="text-sm text-muted-foreground">Conversas reais: café, hotel, aeroporto, rua · {(p.dialogs ?? []).length}/4 feitas</span></span>
        <Play className="h-5 w-5 text-primary" />
      </Link>
      <Link to="/voz" className="mb-6 flex items-center gap-3 border-y border-border py-4"><span className="text-2xl" aria-hidden="true">🎙️</span><span className="min-w-0"><b className="block font-display text-lg">Cápsula da Minha Voz</b><span className="text-sm text-muted-foreground">A tua primeira tentativa e a voz de agora</span></span></Link>

      <div className="mb-5">
        <Button variant="outline" onClick={() => setShowClasses(!showClasses)} aria-expanded={showClasses} aria-controls="classes-list" className="h-auto w-full whitespace-normal py-3"><ChevronDown className={showClasses ? "rotate-180" : ""} />{showClasses ? "Recolher níveis" : "Ver os níveis A1 a C2"}</Button>
        <h2 className="mt-5 font-display text-2xl font-bold">{showClasses ? "Os teus níveis" : `A tua Classe ${here}`}</h2>
        {showClasses && <p className="text-sm text-muted-foreground">{LEVELS.length} Classes · {LEVELS.reduce((sum, level) => sum + level.topics.length, 0)} temas · mais de 1.100 expressões úteis.</p>}
      </div>

      <div id="classes-list">{(showClasses ? LEVEL_BANDS.filter((b) => !!access?.isAdmin || b.to >= here) : [bandOf(here)]).map((b) => {
        const locked = b.soon && !access?.isAdmin;
        return (
          <section key={b.id} aria-label={`Nível ${b.id}`} className="relative mb-6 rounded-3xl border-2 border-primary/20 bg-primary/5 p-3">
            <header className="mb-3 flex items-baseline justify-between gap-2 px-1">
              <span className="min-w-0"><span className="font-display text-3xl font-extrabold text-primary">{b.id}</span> <span className="font-display text-lg font-bold">{b.title}</span></span>
              <span className="shrink-0 text-xs font-bold text-muted-foreground">Classes {b.from}–{b.to}</span>
            </header>
            <div className={locked ? "pointer-events-none select-none opacity-60" : ""} aria-hidden={locked || undefined} inert={locked || undefined}>
            {LEVELS.filter((l) => l.n >= b.from && l.n <= b.to && (showClasses || l.n === here)).map((l) => {
        const open = !!access?.isAdmin || levelAccessible(p, l.n) || l.topics.some(t => grantedLesson(access, t.id));
        const mastery = levelMastery(p, l.n);
        return (
          <details key={l.n} className="group mb-4 overflow-hidden rounded-3xl border-2 border-border bg-card">
            <summary className="flex cursor-pointer list-none items-center gap-3 p-4">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl font-display text-lg font-bold ${open ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                {open ? l.n : <Lock className="h-4 w-4" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold uppercase tracking-wide text-primary">{gradeName(l.n, p.locale)} · {l.stage}</span>
                <span className="block font-display text-lg font-bold leading-tight">{l.title}</span>
                <span className="mt-1 block text-xs text-muted-foreground">{l.topics.length} temas · {levelWords(l.n).length} expressões{open && mastery > 0 ? ` · ${Math.round(mastery * 100)}% dominado` : ""}</span>
              </span>
              <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
            </summary>
            <div className="border-t border-border px-3 pb-3 pt-3">
              <p className="mb-3 px-1 text-sm text-muted-foreground">{l.goal}</p>
              <Link to="/resumo/$level" params={{ level: String(l.n) }} className="mb-4 ml-1 inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-sm font-bold text-secondary-foreground">📖 Resumo da {gradeName(l.n, p.locale)}</Link>
              {hasSkillTracks(l.n) && (open ? (
                <Link to="/habilidades/$class" params={{ class: String(l.n) }} search={{}} className="mb-4 flex items-center gap-3 rounded-2xl border-2 border-accent/40 bg-accent/10 p-3 font-bold">
                  <GraduationCap className="h-6 w-6 shrink-0 text-primary" />
                  <span className="min-w-0 flex-1"><span className="block">Faixa de habilidades</span><span className="block text-xs font-normal text-muted-foreground">Leitura, escrita, conversa e práticas desta classe</span></span>
                  <Play className="h-4 w-4 shrink-0 text-primary" />
                </Link>
              ) : (
                <div className="mb-4 flex items-center gap-3 rounded-2xl bg-muted p-3 text-sm font-semibold text-muted-foreground"><GraduationCap className="h-5 w-5" />Habilidades abrem com a classe</div>
              ))}
              {!open && <p className="mb-3 rounded-2xl bg-muted px-3 py-2 text-xs font-semibold text-muted-foreground">{l.n===2?"Passa na defesa da":"Passa no exame da"} {gradeName(l.n - 1, p.locale)} para praticar estes temas.</p>}
              <div className="space-y-2">
                {l.topics.map((t) => {
                  const tOpen = !!access?.isAdmin || topicUnlocked(p, t.id) || grantedLesson(access, t.id);
                  const inner = (
                    <div className={`flex items-center gap-3 rounded-2xl border-2 p-3 ${tOpen ? "border-border bg-card" : "border-transparent bg-muted/60"}`}>
                      <span className="text-2xl">{t.emoji}</span>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold">{topicLabel(t)}</p>
                        <p className="line-clamp-2 text-xs text-muted-foreground">{open ? t.words.map((word) => ptOf(word, p.locale)).join(" · ") : `${t.words.length} expressões para praticar`}</p>
                      </div>
                      {tOpen ? <span className="flex max-w-12 flex-wrap justify-end gap-0.5 text-xs">{t.words.map((word) => <Dot key={word.id} s={statusOf(p, word.id)} />)}</span> : <Lock className="h-4 w-4 shrink-0 text-muted-foreground" />}
                    </div>
                  );
                  const mid = checkpointTopics(l.n, "meio").length - 1;
                  const tile = tOpen ? <Link key={t.id} to="/licao/$id" params={{ id: t.id }}>{inner}</Link> : <div key={t.id}>{inner}</div>;
                  const idx = l.topics.indexOf(t);
                  if (idx === mid) return [tile, <CheckpointTile key={`${l.n}-meio`} n={l.n} part="meio" />];
                  if (idx === l.topics.length - 1) return [tile, <CheckpointTile key={`${l.n}-final`} n={l.n} part="final" />];
                  return tile;
                })}
                {l.n <= 16 ? <ClassEndTile n={l.n} /> : access?.isAdmin ? <Link to="/exame/$level" params={{ level: String(l.n) }} className="block py-4 font-bold text-primary">Exame da Classe {l.n} →</Link> : null}
                {l.n===1&&(examDone(p,1)||!!access?.isAdmin)&&((p.defensesPassed??[]).includes(1)?<p className="py-4 text-center font-bold text-success">Defesa aprovada ✓ · Encerrada</p>:<Link to="/defesa/$level" params={{level:"1"}} className="block"><Milestone icon="🛡️" title="Defesa por voz da Classe 1" text="Uma conversa ao vivo com a professora: mostra o que já sabes e abre a Classe 2." /></Link>)}
              </div>
            </div>
          </details>
        );
      })}
            {showClasses && b.cert && !access?.isAdmin && <Milestone icon="🎓" title={`Certificado NanoLingo ${b.id}`} text={`Exame em 4 partes e defesa oral por voz — o teu inglês ${b.id} reconhecido com código verificável.`} />}
            </div>
            {locked && (
              <div className="absolute inset-0 grid place-items-center rounded-3xl bg-background/40 p-5 backdrop-blur-[2px]">
                <div className="max-w-xs rounded-2xl border-2 border-primary/30 bg-card p-4 text-center shadow-lg">
                  <Lock className="mx-auto h-6 w-6 text-primary" />
                  <p className="mt-2 font-display text-lg font-bold">Em breve</p>
                  <p className="text-sm text-muted-foreground">A equipa ainda está a preparar as aulas do {b.id} para as disponibilizar. Assim que estiverem prontas, abrem aqui.</p>
                </div>
              </div>
            )}
          </section>
        );
      })}</div>
      {showWarmup && <WarmupCard onDismiss={() => { dismissWarmup(); setShowWarmup(false); }} />}
    </Shell>
  );
}

function WarmupCard({ onDismiss }: { onDismiss: () => void }) {
  const p = useProgress();
  const items = dailyLearningWords(p);
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-background/95 px-5 py-8" role="dialog" aria-modal="true" aria-labelledby="warmup-title">
      <div className="mx-auto max-w-md rounded-3xl border-2 border-primary/25 bg-card p-5 shadow-[var(--shadow-pop)]">
        <div className="flex items-start justify-between gap-3">
          <div><p className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-primary"><Flame className="h-5 w-5" />1 minuto</p><h2 id="warmup-title" className="mt-1 font-display text-3xl font-bold">Aquecimento do Dia</h2></div>
          <button onClick={onDismiss} aria-label="Deixar para depois" className="rounded-full bg-muted p-2 text-muted-foreground"><X className="h-5 w-5" /></button>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">Primeiro aprende e repete; só depois vêm os testes.</p>
        <AudioInstruction firstVisitKey="warmup-intro" text="Este é o aquecimento do dia. Toca em Começar aquecimento para ouvir e repetir expressões da tua classe. Se preferires seguir para a trilha, toca em Deixar para depois." />
        <div className="mt-4 space-y-3">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-3 rounded-2xl bg-secondary p-3 text-secondary-foreground">
              <WordVisual word={item} size="small" />
              <div className="min-w-0 flex-1"><p className="font-display text-xl font-bold">{item.en}</p><p className="text-sm">{ptOf(item, p.locale)}</p><p className="text-xs font-bold text-primary">{pronunciationGuide(item.en)}</p></div>
              <button onClick={() => speak(item.en)} aria-label={`Ouvir ${item.en}`} className="grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-foreground"><Volume2 className="h-5 w-5" /></button>
            </div>
          ))}
        </div>
        <Link to="/aquecimento" className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 font-bold text-primary-foreground"><Flame className="h-5 w-5" />Começar aquecimento</Link>
        <button onClick={onDismiss} className="mt-3 w-full text-sm font-semibold text-muted-foreground">Deixar para depois</button>
      </div>
    </div>
  );
}

function CheckpointTile({ n, part }: { n: number; part: Checkpoint }) {
  const p = useProgress();
  const { data: access } = useLessonAccess();
  const open = checkpointUnlocked(p, n, part) || !!access?.isAdmin;
  const done = checkpointDone(p, n, part);
  const title = n<=16 ? (part === "meio" ? "Exercício 1" : "Exercício 2") : part === "meio" ? "Avaliação intermédia" : "Avaliação final da classe";
  const sub = done ? "Feita ✓ · podes repetir quando quiseres" : open ? (part === "meio" ? "Prática com tudo até aqui" : "Consolida a classe antes do exame") : "Abre quando concluíres os temas acima";
  const inner = (
    <div className={`flex items-center gap-3 rounded-2xl border-2 p-3 ${done ? "border-success/50 bg-success/5" : open ? "border-accent/60 bg-accent/10" : "border-transparent bg-muted/60"}`}>
      <ClipboardCheck className={`h-6 w-6 ${done ? "text-success" : open ? "text-accent" : "text-muted-foreground"}`} />
      <div className="flex-1"><p className="font-bold">{title}</p><p className="text-xs text-muted-foreground">{sub}</p></div>
      {!open && <Lock className="h-4 w-4 text-muted-foreground" />}
    </div>
  );
  return open ? <Link to="/avaliacao/$level/$part" params={{ level: String(n), part }}>{inner}</Link> : inner;
}

function Milestone({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="mt-3 flex items-center gap-3 rounded-2xl border-2 border-accent bg-linear-to-br from-accent/25 via-card to-primary/15 p-4 shadow-[var(--shadow-pop)]">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-accent/30 text-2xl" aria-hidden="true">{icon}</span>
      <span className="min-w-0"><b className="block font-display text-lg leading-tight">{title}</b><span className="block text-xs text-muted-foreground">{text}</span></span>
    </div>
  );
}

function ClassEndTile({ n }: { n: number }) {
  const p = useProgress(), admin = useLessonAccess().data?.isAdmin === true;
  const get = useServerFn(getClassVoice);
  const state = useQuery({ queryKey: ["class-voice", localAccountId(), n, "teacher"], queryFn: () => get({ data: { level: n, mode: "teacher" } }), enabled: levelUnlocked(p,n) && checkpointDone(p,n,"final") && !admin });
  const exercises = checkpointDone(p,n,"meio") && checkpointDone(p,n,"final");
  const examOpen = admin || exercises && (state.data?.passed || state.data?.closed);
  return <div className="space-y-2">
    {admin || exercises ? <Link to="/professor/$level" params={{ level:String(n) }} className="flex items-center gap-3 border-y border-accent/40 py-4 font-bold text-primary">🎙️ Professor · {state.data?.closed ? "Encerrado" : state.data?.passed ? "Aprovado ✓" : "70% para abrir o exame"}</Link> : <p className="py-3 text-sm text-muted-foreground">Professor · abre depois do Exercício 2</p>}
    {examOpen ? <Link to="/exame/$level" params={{ level:String(n) }} className="flex items-center gap-3 border-y-2 border-primary py-4 font-bold text-primary"><Trophy className="size-5" />Exame {isExamLevel(n) ? LEVEL_EXAMS[n].label + " · partes escritas e por voz" : "da Classe " + n + " · 3 fases"} →</Link> : <p className="flex items-center gap-2 py-3 text-sm text-muted-foreground"><Lock className="size-4" />Exame · aprova o Exercício 2 e o professor</p>}
  </div>;
}
