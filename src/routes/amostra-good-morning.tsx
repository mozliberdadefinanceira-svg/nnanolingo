import { createFileRoute } from "@tanstack/react-router";
import { GoodMorningSample } from "@/components/GoodMorningSample";

export const Route = createFileRoute("/amostra-good-morning")({
  head: () => ({
    meta: [
      { title: "Good morning — Aula em quadro branco | NanoLingo" },
      {
        name: "description",
        content:
          "Uma amostra de Good morning com a professora Ava, desenhos animados e narração calma. Tema 1 da primeira classe do NanoLingo.",
      },
      { property: "og:title", content: "Good morning — Amostra de aula NanoLingo" },
      {
        property: "og:description",
        content:
          "Aprende a cumprimentar de manhã com a professora Ava numa cena animada em quadro branco.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: GoodMorningSample,
});
