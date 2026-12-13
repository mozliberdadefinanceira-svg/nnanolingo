import { createFileRoute } from "@tanstack/react-router";
import { ClassVoice } from "@/components/ClassVoice";
export const Route = createFileRoute("/_authenticated/professor/$level")({
  head: ({ params }) => ({ meta: [{ title: `Professor · Classe ${params.level} — NanoLingo` }, { name: "description", content: "Conversa ao vivo com o professor para preparar o exame da classe." }, { property: "og:title", content: `Professor · Classe ${params.level} — NanoLingo` }, { property: "og:description", content: "Encontro de preparação, revisão grátis e aprovação a partir de 70%." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: () => { const n = Number(Route.useParams().level); return Number.isInteger(n) && n >= 1 && n <= 16 ? <ClassVoice level={n} /> : <p>Classe indisponível.</p>; },
});