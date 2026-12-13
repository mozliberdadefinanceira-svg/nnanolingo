import { useEffect, useState } from "react";
import { Bell, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { accountKey, localAccountId } from "@/lib/local-account";
import { useProgress } from "@/lib/progress";
import { useLessonAccess } from "@/lib/lesson-access-query";
import { enablePushNotifications, isIPhoneWithoutInstalledApp, pushPreviewRefused } from "@/lib/push-client";

export function PushPermissionCard({ eligible: forced = false }: { eligible?: boolean }) {
  const progress = useProgress();
  const access = useLessonAccess();
  const [dismissed, setDismissed] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => { setDismissed(localStorage.getItem(accountKey("nanolingo:push-card", localAccountId())) === "dismissed"); }, []);
  const eligible = forced || progress.topicsDone.length > 0 || !!access.data?.trial;
  if (!eligible || dismissed) return null;

  const dismiss = () => { localStorage.setItem(accountKey("nanolingo:push-card", localAccountId()), "dismissed"); setDismissed(true); };
  const enable = async () => {
    setBusy(true); setMessage("");
    try {
      const result = await enablePushNotifications(navigator.userAgent);
      if (result === "enabled") { setMessage("Notificações ativadas neste aparelho."); dismiss(); }
      else if (result === "denied") setMessage("O navegador bloqueou a permissão. Podes ativar nas definições de notificações deste site.");
      else if (result === "unsupported") setMessage("Este navegador não suporta notificações em segundo plano.");
      else if (result === "error") setMessage("Não foi possível ativar agora. Tenta novamente nas Definições.");
    } catch { setMessage("Não foi possível ativar agora. O teu estudo continua disponível."); }
    finally { setBusy(false); }
  };

  return <section aria-label="Lembretes de estudo" className="relative mb-4 w-full rounded-2xl border-2 border-primary/25 bg-card p-4 text-left shadow-sm">
    <Button variant="ghost" size="icon" aria-label="Fechar convite de notificações" onClick={dismiss} className="absolute right-1 top-1 size-8 text-muted-foreground"><X /></Button>
    <div className="flex items-start gap-3 pr-6"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"><Bell /></span><div>
      <h2 className="font-display text-lg font-bold">Queres que eu te lembre de estudar?</h2>
      <p className="mt-1 text-sm text-muted-foreground">E também te aviso quando o pagamento for aprovado.</p>
    </div></div>
    {pushPreviewRefused() ? <p role="status" className="mt-3 text-sm font-semibold">As notificações em segundo plano funcionam no app publicado; nesta pré-visualização podes testar as preferências.</p>
      : isIPhoneWithoutInstalledApp() ? <p role="status" className="mt-3 text-sm font-semibold">No iPhone, instala primeiro: Partilhar → Adicionar ao ecrã principal. Depois abre o app instalado para ativar.</p>
      : <Button className="mt-3 w-full" disabled={busy} onClick={() => void enable()}>{busy ? "A ativar…" : "Ativar lembretes"}</Button>}
    {message && <p role="status" className="mt-2 text-sm">{message}</p>}
  </section>;
}
