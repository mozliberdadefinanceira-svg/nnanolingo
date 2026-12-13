import { Link } from "@tanstack/react-router";
import { BookOpen, FilePenLine, FolderKanban, Headphones, Languages, MessageCircle, Mic2 } from "lucide-react";
import type { SkillClass, SkillKind } from "@/lib/skills/spec";
import { skillKinds } from "@/lib/skills/spec";
import { ReadingPractice } from "./skills/ReadingPractice";
import { WritingPractice } from "./skills/WritingPractice";
import { ListeningPractice } from "./skills/ListeningPractice";
import { PronunciationPractice } from "./skills/PronunciationPractice";
import { MediationPractice } from "./skills/MediationPractice";
import { ConversationPractice } from "./skills/ConversationPractice";
import { ProjectPractice } from "./skills/ProjectPractice";

const labels: Record<SkillKind, string> = {
  reading: "Leitura",
  writing: "Escrita",
  listening: "Escuta",
  pronunciation: "Pronúncia",
  mediation: "Mediação",
  conversation: "Conversa livre",
  project: "Projeto final",
};

const icons = {
  reading: BookOpen,
  writing: FilePenLine,
  listening: Headphones,
  pronunciation: Mic2,
  mediation: Languages,
  conversation: MessageCircle,
  project: FolderKanban,
} as const;

export function SkillWorkshop({ activity, active }: { activity: SkillClass; active: SkillKind }) {
  const kinds = skillKinds(activity);
  return (
    <div>
      <div className="mb-5 grid grid-cols-2 gap-2" aria-label="Faixas de habilidades">
        {kinds.map((kind) => {
          const Icon = icons[kind];
          return (
            <Link
              key={kind}
              to="/habilidades/$class"
              params={{ class: String(activity.classNumber) }}
              search={{ atividade: kind }}
              aria-current={active === kind ? "page" : undefined}
              className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl border-2 p-2 text-center text-xs font-bold ${active === kind ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground"}`}
            >
              <Icon className="h-5 w-5" />{labels[kind]}
            </Link>
          );
        })}
      </div>

      {active === "reading" && <ReadingPractice classNumber={activity.classNumber} activity={activity.reading} />}
      {active === "writing" && <div className="space-y-5">{activity.writing.map((writing) => <WritingPractice key={writing.id} classNumber={activity.classNumber} activity={writing} />)}</div>}
      {active === "listening" && activity.listening && <ListeningPractice activity={activity.listening} />}
      {active === "pronunciation" && activity.pronunciation && <PronunciationPractice activity={activity.pronunciation} />}
      {active === "mediation" && activity.mediation && <MediationPractice classNumber={activity.classNumber} activity={activity.mediation} />}
      {active === "conversation" && <ConversationPractice classNumber={activity.classNumber} activity={activity.conversation} />}
      {active === "project" && activity.classNumber === 24 && <ProjectPractice />}
    </div>
  );
}
