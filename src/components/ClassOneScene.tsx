import { ClassOneStudioScene } from "@/components/ClassOneStudioScene";
import type { Scene } from "@/lib/class-one-lessons";
import { LEVELS } from "@/lib/content";

/** Unaided quiz artwork: the same finished studio drawings, but never the answer, caption or translation. */
export function ClassOneScene({ scene, large = false, sourceId }: { scene: Scene; large?: boolean; sourceId?: string }) {
  const topicId = LEVELS[0]?.topics.find((topic) => topic.words.some((word) => word.id === sourceId))?.id ?? "1.1";
  return (
    <figure
      aria-label="Imagem da pergunta"
      className={`class-one-scene studio-quiz-scene ${large ? "studio-quiz-large" : ""}`}
      data-topic={topicId}
    >
      <ClassOneStudioScene
        scene={scene}
        topicId={topicId}
        title=""
        time={2}
        localTime={2}
        speaking={false}
        speaker="teacher"
        quiz
      />
    </figure>
  );
}
