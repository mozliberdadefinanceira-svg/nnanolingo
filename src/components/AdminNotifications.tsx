import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Bell, MousePointerClick, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getNotificationStats, sendTestNotification } from "@/lib/notifications.functions";

export function AdminNotifications() {
  const stats = useQuery({ queryKey: ["admin-notification-stats"], queryFn: () => getNotificationStats(), retry: false });
  const [notice, setNotice] = useState("");
  const test = useMutation({
    mutationFn: () => sendTestNotification(),
    onSuccess: result => setNotice(result.simulated ? "Envio simulado concluído. Neste ambiente não há um aparelho inscrito; no app publicado, ativa primeiro as notificações nas tuas Definições." : result.status === "sent" ? `Teste enviado para ${result.delivered} de ${result.devices} aparelhos.` : "Não foi possível enviar o teste agora."),
    onError: error => setNotice(error.message),
  });
  return <section aria-labelledby="admin-notifications" className="my-7 rounded-lg border border-border bg-card p-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 id="admin-notifications" className="flex items-center gap-2 font-display text-xl font-bold"><Bell />Notificações</h2><p className="text-sm text-muted-foreground">Teste pessoal e totais de envios e cliques por tipo.</p></div><Button disabled={test.isPending} onClick={() => test.mutate()}><Send />{test.isPending ? "A enviar…" : "Enviar notificação de teste para mim"}</Button></div>
    {notice && <p role="status" className="mt-3 rounded-md bg-secondary p-3 text-sm font-semibold">{notice}</p>}
    {stats.data && stats.data.length > 0 ? <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[420px] text-left text-sm"><thead><tr className="border-b border-border"><th className="py-2">Tipo</th><th>Enviadas</th><th><span className="flex items-center gap-1"><MousePointerClick className="size-4" />Clicadas</span></th></tr></thead><tbody>{stats.data.map(row => <tr key={row.kind} className="border-b border-border last:border-0"><td className="py-2 font-mono text-xs">{row.kind}</td><td>{row.sent}</td><td>{row.clicked}</td></tr>)}</tbody></table></div> : <p className="mt-3 text-sm text-muted-foreground">Ainda não há envios registados.</p>}
    {stats.error && <p role="alert" className="mt-3 text-sm text-destructive">{stats.error.message}</p>}
  </section>;
}
