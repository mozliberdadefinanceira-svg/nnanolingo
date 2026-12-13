import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Lock } from "lucide-react";
import { Shell } from "@/components/Shell";
import { PlanLock } from "@/components/PlanLock";
import { SkillWorkshop } from "@/components/SkillWorkshop";
import { LEVELS } from "@/lib/content";
import { useLessonAccess } from "@/lib/lesson-access-query";
import { requiredPlan, planAllows } from "@/lib/plans";
import { levelAccessible, useProgress } from "@/lib/progress";
import { skillsForClass } from "@/lib/skills";
import { skillKinds, type SkillKind } from "@/lib/skills/spec";
import { grantedLesson } from "@/lib/student-controls";

const classNumber = (value: string) => Number.parseInt(value, 10);

export const Route = createFileRoute("/_authenticated/habilidades/$class")({
  head: ({ params }) => {
    const activity = skillsForClass(classNumber(params.class));
    const title = activity ? `${activity.classNumber}ª Classe · Habilidades` : "Habilidades";
    const description = activity ? `Leitura, escrita, conversa e outras práticas do currículo da ${activity.classNumber}ª Classe, sem exame.` : "Práticas de inglês do currículo NanoLingo.";
    return { meta: [
      { title: `${title} — NanoLingo` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} — NanoLingo` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ] };
  },
  validateSearch: (search: Record<string, unknown>): { atividade?: string } => ({
    ...(typeof search["atividade"] === "string" && search["atividade"] ? { atividade: search["atividade"] } : {}),
  }),
  component: SkillsPage,
  notFoundComponent: () => <Shell><p className="p-8 text-center">Esta faixa de habilidades não existe.</p></Shell>,
});

function SkillsPage() {
  const { class: classParam } = Route.useParams();
  const search = Route.useSearch();
  const n = classNumber(classParam);
  const activity = skillsForClass(n);
  const p = useProgress();
  const access = useLessonAccess();

  if (!activity) return <Shell><div className="p-8 text-center"><h1 className="font-display text-2xl font-bold">Classe não encontrada</h1><Link to="/" className="mt-4 inline-block text-primary underline">Voltar ao percurso</Link></div></Shell>;
  if (access.isPending) return <Shell><p role="status" className="p-8 text-center text-muted-foreground">A verificar o teu plano…</p></Shell>;
  if (access.error) return <Shell><p role="alert">{access.error.message}</p></Shell>;

  const firstTopic = LEVELS.find((level) => level.n === n)?.topics[0];
  const need = requiredPlan(firstTopic?.id ?? `${n}.1`, p.profile?.level);
  const granted = grantedLesson(access.data, firstTopic?.id ?? `${n}.1`, access.now.getTime());
  if (need !== "free" && !granted && !planAllows(access.data?.paidPlan ?? "free", firstTopic?.id ?? `${n}.1`, p.profile?.level)) {
    return <PlanLock need={need} level={p.profile?.level} title={`${n}ª Classe · Habilidades`} />;
  }
  if (!access.data?.isAdmin && !levelAccessible(p, n)) {
    return <Shell><div className="flex flex-1 flex-col items-center justify-center gap-4 text-center"><Lock className="h-10 w-10 text-muted-foreground" /><h1 className="font-display text-2xl font-bold">Esta classe ainda está fechada</h1><p className="text-sm text-muted-foreground">Continua o teu percurso para abrir estas práticas.</p><Link to="/" className="font-bold text-primary underline">Voltar ao percurso</Link></div></Shell>;
  }

  const kinds = skillKinds(activity);
  const requested = search.atividade as SkillKind | undefined;
  const active = requested && kinds.includes(requested) ? requested : kinds[0]!;
  return (
    <Shell>
      <Link to="/" className="mb-3 inline-flex items-center gap-2 text-sm font-bold text-primary"><ArrowLeft className="h-4 w-4" />Voltar às classes</Link>
      <header className="mb-5 border-b-2 border-primary/20 pb-4">
        <p className="text-xs font-extrabold uppercase tracking-wider text-primary">{n}ª CLASSE · FAIXA DE HABILIDADES</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold">{activity.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Prática complementar do currículo. Não altera provinhas, exames ou certificação.</p>
      </header>
      <SkillWorkshop activity={activity} active={active} />
    </Shell>
  );
}
