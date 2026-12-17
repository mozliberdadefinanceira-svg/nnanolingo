import { useSyncExternalStore } from "react";
import { Link } from "@tanstack/react-router";
import { localAccountId, subscribeAccount } from "@/lib/local-account";
import { addOfflineLevels, prepareOfflineForAccount, useOfflinePreparation } from "@/lib/offline-preparation";
import { OFFLINE_LEVEL_IDS } from "@/lib/offline-levels";
import { useCloudSyncStatus } from "@/lib/cloud-sync";
import { Button } from "@/components/ui/button";

/** `compact` is the home version: one discreet line, with the details left to the settings page. */
export function OfflinePreparationNotice({ compact = false }: { compact?: boolean } = {}) {
  const userId = useSyncExternalStore(subscribeAccount, localAccountId, () => null);
  const preparation = useOfflinePreparation();
  const sync = useCloudSyncStatus();
  if (!userId) return null;
  const mine = preparation.userId === userId;
  const levels = mine ? preparation.levels : [];
  const missing = OFFLINE_LEVEL_IDS.filter((id) => !levels.includes(id));
  const named = levels.join(", ");
  if (compact) {
    if (!mine || (preparation.phase !== "preparing" && preparation.phase !== "paused")) return null;
    const paused = preparation.phase === "paused";
    return <section aria-label="Offline e progresso" className="mb-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 text-xs text-muted-foreground">
      <p className="truncate">{paused ? "Download offline em pausa" : "A baixar para uso offline"} · {preparation.percent}%</p>
      {paused ? <button type="button" className="font-semibold text-primary" onClick={() => void prepareOfflineForAccount(userId)}>Continuar</button> : <Link to="/definicoes" className="font-semibold text-primary">Detalhes</Link>}
      <progress aria-label="Progresso da instalação offline" max={100} value={preparation.percent} className="col-span-2 mt-1 h-1 w-full accent-primary" />
    </section>;
  }
  return <section aria-label="Offline e progresso" className="mb-4 rounded-2xl border border-border bg-card p-3 text-sm">
    {preparation.userId === userId && <>
      {preparation.phase === "preparing" && <><p className="font-semibold">A preparar o uso offline{named ? ` (${named})` : ""} · {preparation.percent}%</p><progress aria-label="Progresso da instalação offline" max={100} value={preparation.percent} className="mt-2 h-2 w-full accent-primary" /><p className="mt-1 text-muted-foreground">Se queres usar offline, por favor deixa terminar de processar. Mantém esta página aberta e os dados ligados.</p></>}
      {preparation.phase === "complete" && <p role="status" className="font-semibold text-primary">Instalação offline concluída · 100%. {named ? `As aulas de ${named} ` : "As aulas guardadas "}já podem ser usadas offline. IA e pagamentos precisam de internet.</p>}
      {preparation.phase === "paused" && <><p>Preparação offline por concluir · {preparation.percent}%. Liga os dados para continuar; os ficheiros já guardados não se perdem.</p><Button variant="outline" size="sm" className="mt-2" onClick={() => void prepareOfflineForAccount(userId)}>Continuar preparação offline</Button></>}
      {preparation.phase === "preview" && <p className="text-muted-foreground">A preparação offline fica disponível no aplicativo publicado, não nesta prévia.</p>}
      {preparation.phase === "unsupported" && <p className="text-muted-foreground">Este navegador não permite guardar o aplicativo offline. Podes continuar online.</p>}
      {(preparation.phase === "preparing" || preparation.phase === "complete" || preparation.phase === "paused") && missing.length > 0 && <div className="mt-2 flex flex-wrap items-center gap-2" role="group" aria-label="Baixar mais níveis">
        <span className="text-xs text-muted-foreground">Baixar também:</span>
        {missing.map((id) => <Button key={id} variant="outline" size="sm" className="h-8 px-3" aria-label={`Baixar o nível ${id}`} onClick={() => void addOfflineLevels(userId, [id])}>{id}</Button>)}
        {missing.length > 1 && <Button variant="outline" size="sm" className="h-8 px-3" onClick={() => void addOfflineLevels(userId, missing)}>Todos os níveis</Button>}
      </div>}
    </>}
    <p role="status" className="mt-2 text-xs text-muted-foreground">{sync.userId === userId && sync.phase === "saved" ? "O teu progresso está guardado neste aparelho e sincronizado com a tua conta." : sync.userId === userId && sync.phase === "saving" ? "A salvar o teu progresso na tua conta…" : "O teu progresso fica guardado neste aparelho. Entra com os dados ligados para conseguir salvar o teu progresso na tua conta."}</p>
  </section>;
}
