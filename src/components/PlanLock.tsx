import { Link } from "@tanstack/react-router";
import { LockKeyhole } from "lucide-react";
import { Shell } from "@/components/Shell";
import { tastingText, type Plan } from "@/lib/plans";

export function PlanLock({ need, title, level, notice }: { need: Exclude<Plan, "free">; title: string; level?: string | undefined; notice?: string }) {

  return <Shell>
    {notice && <p role="alert" className="rounded-2xl bg-secondary p-4">{notice}</p>}
    <div className="mx-auto mt-8 max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
      <LockKeyhole className="mx-auto mb-3 size-10 text-primary" />
      <h1 className="font-display text-2xl font-bold">{title}</h1>
      <p className="mt-3 text-muted-foreground">{tastingText(level)} Escolhe o Básico ou Avançado para continuar em todas as classes.</p>
      <Link to="/planos" className="mt-6 block rounded-2xl bg-primary py-4 font-bold text-primary-foreground">Ir para o pagamento</Link>
      <Link to="/planos" search={{ explore: true }} className="mt-3 block py-2 text-sm font-semibold text-muted-foreground">Explorar mais</Link>
      <Link to="/" className="mt-3 block py-2 font-semibold text-muted-foreground">Voltar ao início</Link>
    </div>
  </Shell>;
}
