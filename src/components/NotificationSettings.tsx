import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, BellOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { getNotificationPreferences, updateNotificationPreferences } from "@/lib/notifications.functions";
import { disablePushOnThisDevice, enablePushNotifications, isIPhoneWithoutInstalledApp, pushPreviewRefused } from "@/lib/push-client";

export function NotificationSettings() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["notification-preferences"], queryFn: () => getNotificationPreferences(), retry: false });
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ studyReminders: true, sales: true, account: true, preferredHour: 18, timezone: "Africa/Maputo" as "Africa/Maputo" | "America/Sao_Paulo" });
  useEffect(() => { if (query.data) setForm({ studyReminders: query.data.studyReminders, sales: query.data.sales, account: query.data.account, preferredHour: query.data.preferredHour, timezone: query.data.timezone }); }, [query.data]);
  const save = useMutation({
    mutationFn: (next: typeof form) => updateNotificationPreferences({ data: next }),
    onSuccess: async () => { setNotice("Preferências guardadas."); await client.invalidateQueries({ queryKey: ["notification-preferences"] }); },
    onError: error => setNotice(error.message),
  });
  const change = (next: typeof form) => { setForm(next); setNotice(""); save.mutate(next); };
  const enable = async () => {
    setBusy(true); setNotice("");
    try {
      const result = await enablePushNotifications(navigator.userAgent);
      setNotice(result === "enabled" ? "Este aparelho está inscrito." : result === "denied" ? "Ativa a permissão deste site nas definições do navegador." : result === "unsupported" ? "Este navegador não suporta Web Push." : "Não foi possível ativar neste momento.");
    } catch { setNotice("Não foi possível ativar neste aparelho."); }
    finally { setBusy(false); }
  };
  const disable = async () => {
    setBusy(true); setNotice("");
    try { await disablePushOnThisDevice(); setNotice("Este aparelho deixou de receber notificações. As preferências da conta não mudaram."); }
    catch { setNotice("Não foi possível desligar este aparelho."); }
    finally { setBusy(false); }
  };
  const rows = [
    { key: "studyReminders" as const, title: "Estudo", description: "Meta diária, revisões e lembretes para voltar." },
    { key: "sales" as const, title: "Promoções e planos", description: "Teste grátis, ofertas e continuidade do plano." },
    { key: "account" as const, title: "Conta e pagamentos", description: "Pagamentos, Lilas, convites e validade do plano." },
  ];
  return <section className="mt-8" aria-labelledby="notification-settings">
    <h2 id="notification-settings" className="font-display text-2xl font-bold">Notificações</h2>
    <p className="mt-1 text-sm text-muted-foreground">Escolhe o que queres receber e a hora do lembrete. Nada é enviado entre 21:00 e 08:00.</p>
    {query.isPending ? <p role="status" className="mt-3 text-sm">A carregar preferências…</p> : <>
      <div className="mt-4 divide-y divide-border rounded-2xl border border-border bg-card px-4">{rows.map(row => <label key={row.key} className="flex items-center justify-between gap-4 py-4">
        <span><span className="block font-semibold">{row.title}</span><span className="text-sm text-muted-foreground">{row.description}</span></span>
        <Switch aria-label={row.title} checked={form[row.key]} disabled={save.isPending} onCheckedChange={checked => change({ ...form, [row.key]: checked })} />
      </label>)}</div>
      <label className="mt-4 block text-sm font-semibold">Hora preferida do lembrete<select className="mt-1 h-11 w-full rounded-md border border-input bg-background px-3" value={form.preferredHour} disabled={save.isPending} onChange={event => change({ ...form, preferredHour: Number(event.target.value) })}>{Array.from({ length: 14 }, (_, index) => index + 8).map(hour => <option key={hour} value={hour}>{String(hour).padStart(2, "0")}:00</option>)}</select></label>
      <div className="mt-4 rounded-2xl bg-secondary p-4">
        {pushPreviewRefused() ? <p role="status" className="text-sm">O pedido de permissão fica oculto nesta pré-visualização. No app publicado podes inscrever este aparelho.</p> : isIPhoneWithoutInstalledApp() ? <p role="status" className="text-sm font-semibold">No iPhone: Partilhar → Adicionar ao ecrã principal. Abre o app instalado e volta aqui para ativar.</p> : <div className="flex flex-col gap-2 sm:flex-row"><Button disabled={busy} onClick={() => void enable()}><Bell />Ativar neste aparelho</Button><Button variant="outline" disabled={busy} onClick={() => void disable()}><BellOff />Desligar este aparelho</Button></div>}
      </div>
    </>}
    {query.error && <p role="alert" className="mt-2 text-sm text-destructive">{query.error.message}</p>}
    {notice && <p role="status" className="mt-2 text-sm font-semibold">{notice}</p>}
  </section>;
}
