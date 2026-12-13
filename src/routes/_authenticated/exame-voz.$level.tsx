import { createFileRoute } from "@tanstack/react-router";
import { ClassVoice } from "@/components/ClassVoice";
export const Route = createFileRoute("/_authenticated/exame-voz/$level")({
  head: ({ params }) => ({ meta: [{ title: `Exame por voz · Classe ${params.level} — NanoLingo` }, { name: "description", content: "Compreensão, inferência e argumentação por voz no exame B1/B2." }, { property: "og:title", content: `Exame por voz · Classe ${params.level} — NanoLingo` }, { property: "og:description", content: "Respostas próprias por voz, antes da defesa oral e do certificado." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: () => { const n = Number(Route.useParams().level); return n === 12 || n === 16 ? <ClassVoice level={n} mode="exam_voice" /> : <p>Exame indisponível.</p>; },
});