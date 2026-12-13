import { useSyncExternalStore } from "react";
import { localAccountId, subscribeAccount } from "@/lib/local-account";
import { prepareOfflineForAccount, useOfflinePreparation } from "@/lib/offline-preparation";
import { useCloudSyncStatus } from "@/lib/cloud-sync";
import { Button } from "@/components/ui/button";

export function OfflinePreparationNotice() {
  const userId = useSyncExternalStore(subscribeAccount, localAccountId, () => null);
  const preparation = useOfflinePreparation();
  const sync = useCloudSyncStatus();
  if (!userId) return null;
  return <section aria-label="Offline e progresso" className="mb-4 rounded-2xl border border-border bg-card p-3 text-sm">
    {preparation.userId === userId && <>
      {preparation.phase === "preparing" && <><p className="font-semibold">A preparar o uso offline · {preparation.percent}%</p><progress aria-label="Progresso da instalação offline" max={100} value={preparation.percent} className="mt-2 h-2 w-full accent-primary" /><p className="mt-1 text-muted-foreground">Se queres usar offline, por favor deixa terminar de processar. Mantém esta página aberta e os dados ligados.</p></>}
      {preparation.phase === "complete" && <p role="status" className="font-semibold text-primary">Instalação offline concluída · 100%. As aulas guardadas já podem ser usadas offline. IA e pagamentos precisam de internet.</p>}
      {preparation.phase === "paused" && <><p>Preparação offline por concluir · {preparation.percent}%. Liga os dados para continuar; os ficheiros já guardados não se perdem.</p><Button variant="outline" size="sm" className="mt-2" onClick={() => void prepareOfflineForAccount(userId)}>Continuar preparação offline</Button></>}
      {preparation.phase === "preview" && <p className="text-muted-foreground">A preparação offline fica disponível no aplicativo publicado, não nesta prévia.</p>}
      {preparation.phase === "unsupported" && <p className="text-muted-foreground">Este navegador não permite guardar o aplicativo offline. Podes continuar online.</p>}
    </>}
    <p role="status" className="mt-2 text-xs text-muted-foreground">{sync.userId === userId && sync.phase === "saved" ? "O teu progresso está guardado neste aparelho e sincronizado com a tua conta." : sync.userId === userId && sync.phase === "saving" ? "A salvar o teu progresso na tua conta…" : "O teu progresso fica guardado neste aparelho. Entra com os dados ligados para conseguir salvar o teu progresso na tua conta."}</p>
  </section>;
}
