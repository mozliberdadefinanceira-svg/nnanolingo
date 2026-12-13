import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { BadgeCheck, Download, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { certificateDate, certificateLabel, certificateRows, whatsappShareUrl } from "@/lib/certificate";
import { certificatePdf, deliverFile } from "@/lib/certificate-pdf";
import { verifyCertificate } from "@/lib/certificate.functions";

const certificateQuery = (code: string) =>
  queryOptions({
    queryKey: ["certificate", code],
    queryFn: async () => {
      const certificate = await verifyCertificate({ data: { code } });
      if (!certificate) throw notFound();
      return certificate;
    },
  });

export const Route = createFileRoute("/certificado/$code")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(certificateQuery(params.code)),
  head: ({ loaderData }) => {
    const title = loaderData
      ? `Certificado NanoLingo ${certificateLabel(loaderData.level)} · ${loaderData.student_name}`
      : "Verificação de certificado — NanoLingo";
    const description = loaderData
      ? `Certificado de inglês de nível ${certificateLabel(loaderData.level)} verificado pelo NanoLingo.`
      : "Verifica a autenticidade de um certificado NanoLingo.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        ...(loaderData ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  component: CertificatePage,
  notFoundComponent: () => (
    <Message title="Certificado não encontrado">
      Este código não corresponde a nenhum certificado NanoLingo. Confirma se o código está completo.
    </Message>
  ),
  errorComponent: ({ error }: ErrorComponentProps) => (
    <Message title="Verificação indisponível">
      {error instanceof Error && error.message ? error.message : "Tenta novamente daqui a pouco."}
    </Message>
  ),
});

function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-5 text-center">
      <h1 className="font-display text-3xl font-bold">{title}</h1>
      <p className="text-muted-foreground">{children}</p>
      <Link to="/" className="font-bold text-primary">Ir para o NanoLingo</Link>
    </main>
  );
}

function CertificatePage() {
  const { code } = Route.useParams();
  const { data: certificate } = useSuspenseQuery(certificateQuery(code));
  const label = certificateLabel(certificate.level);
  // The file is built ahead of the click, so phones keep the tap that allows saving it.
  const [share, setShare] = useState<{ pdf: Blob; url: string } | null>(null);
  useEffect(() => {
    let live = true;
    const url = window.location.href;
    void certificatePdf(certificate, url).then((pdf) => {
      if (live) setShare({ pdf, url });
    });
    return () => {
      live = false;
    };
  }, [certificate]);
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-5 px-5 py-8">
      <p className="flex items-center justify-center gap-2 rounded-2xl bg-success/10 p-3 text-center text-sm font-bold text-success">
        <BadgeCheck className="h-5 w-5 shrink-0" /> Certificado verificado pelo NanoLingo
      </p>
      <article className="rounded-3xl border-4 border-double border-primary bg-card p-6 text-center shadow-sm">
        <p className="font-display text-lg font-bold text-primary">NanoLingo</p>
        <h1 className="mt-2 font-display text-3xl font-bold">Certificado de nível {label}</h1>
        <p className="mt-5 text-sm text-muted-foreground">Certifica-se que</p>
        <p className="mt-1 font-display text-3xl font-bold break-words">{certificate.student_name}</p>
        <p className="mt-3 text-sm text-muted-foreground">
          foi aprovado(a) no exame e na defesa oral de inglês de nível {label}, em {certificateDate(certificate.issued_at)}.
        </p>
        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {certificateRows(certificate).map((row) => (
            <div key={row.label} className="rounded-2xl bg-secondary/60 p-3">
              <dd className="font-display text-2xl font-bold text-primary">{row.value}%</dd>
              <dt className="text-xs text-muted-foreground">{row.label}</dt>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-xs text-muted-foreground">Código de verificação</p>
        <p className="font-mono text-sm font-bold break-all">{certificate.code}</p>
      </article>
      <div className="grid gap-3 sm:grid-cols-2">
        <Button size="lg" disabled={!share} onClick={() => share && void deliverFile(share.pdf, `certificado-nanolingo-${label}.pdf`)}>
          <Download className="h-5 w-5" /> {share ? "Baixar PDF" : "A preparar o PDF…"}
        </Button>
        {share ? (
          <Button size="lg" variant="secondary" asChild>
            <a href={whatsappShareUrl(certificate, share.url)} target="_blank" rel="noreferrer">
              <Share2 className="h-5 w-5" /> Partilhar no WhatsApp
            </a>
          </Button>
        ) : (
          <Button size="lg" variant="secondary" disabled>
            <Share2 className="h-5 w-5" /> Partilhar no WhatsApp
          </Button>
        )}
      </div>
      <Link to="/" className="text-center font-bold text-primary">Ir para o NanoLingo</Link>
    </main>
  );
}
