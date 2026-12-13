import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Bell } from "lucide-react";
import { markAreaRead } from "@/lib/area-notifications.functions";
import { areaInboxQuery, unreadLabel, useAreaInbox, type NotificationArea } from "@/lib/area-notifications";
import { localAccountId } from "@/lib/local-account";

/** Red count of unseen notices; renders nothing at zero. */
export function UnreadBadge({ area, enabled = true, className = "" }: { area: NotificationArea; enabled?: boolean; className?: string }) {
  const { data } = useAreaInbox(area, enabled);
  const count = data?.unread ?? 0;
  if (!count) return null;
  return <span role="status" aria-label={`${count} ${count === 1 ? "notificação não vista" : "notificações não vistas"}`} className={`inline-grid h-5 min-w-5 place-items-center rounded-full bg-destructive px-1.5 text-[11px] font-extrabold leading-none text-destructive-foreground ${className}`}>{unreadLabel(count)}</span>;
}

const when = (value: string) => new Intl.DateTimeFormat("pt-PT", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
const TARGETS = { receipt: "/administracao/solicitacoes", receipt_lilas: "/administracao/lilas", withdrawal: "/administracao/parceiros" } as const;

/** Opening the list counts as seeing it: the counter returns to zero while this visit still highlights what was new. */
export function AreaInbox({ area }: { area: NotificationArea }) {
  const { data } = useAreaInbox(area);
  const client = useQueryClient();
  const mark = useServerFn(markAreaRead);
  const [all, setAll] = useState(false);
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const marking = useRef(false);
  useEffect(() => {
    if (!data || data.unread === 0 || marking.current) return;
    marking.current = true;
    setFresh(previous => new Set([...previous, ...data.items.filter(item => item.unread).map(item => item.id)]));
    void mark({ data: { area } }).then(() => {
      client.setQueryData(areaInboxQuery(area, localAccountId()).queryKey, current => current ? { unread: 0, items: current.items.map(item => ({ ...item, unread: false })) } : current);
    }).catch(() => undefined).finally(() => { marking.current = false; });
  }, [data, area, mark, client]);
  if (!data) return null;
  const items = all ? data.items : data.items.slice(0, 5);
  return <section aria-labelledby={`inbox-${area}`} className="mb-6 rounded-lg border border-border bg-card p-4">
    <h2 id={`inbox-${area}`} className="flex items-center gap-2 font-display text-xl font-bold"><Bell className="size-5 text-primary" />Avisos{fresh.size > 0 && <span className="rounded-full bg-destructive px-2 py-0.5 text-xs font-extrabold text-destructive-foreground">{fresh.size} {fresh.size === 1 ? "novo" : "novos"}</span>}</h2>
    {items.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Ainda não há avisos. Os próximos movimentos importantes aparecem aqui.</p> : <ul className="mt-3 divide-y divide-border">
      {items.map(item => {
        const target = area === "admin" && item.kind in TARGETS ? TARGETS[item.kind as keyof typeof TARGETS] : null;
        return <li key={item.id} className={`grid grid-cols-[auto_minmax(0,1fr)] gap-3 py-2.5 ${fresh.has(item.id) ? "bg-destructive/5" : ""}`}>
          <span aria-hidden="true" className={`mt-1.5 size-2.5 rounded-full ${fresh.has(item.id) ? "bg-destructive" : "bg-border"}`} />
          <div className="min-w-0"><p className="text-sm font-bold">{item.title} <span className="font-normal text-muted-foreground">· {when(item.createdAt)}</span></p><p className="text-sm text-muted-foreground">{item.body}</p>{target && <Link to={target} className="text-sm font-bold text-primary">Abrir →</Link>}</div>
        </li>;
      })}
    </ul>}
    {data.items.length > 5 && <button type="button" onClick={() => setAll(!all)} className="mt-2 text-sm font-bold text-primary">{all ? "Mostrar menos" : `Ver todos (${data.items.length})`}</button>}
  </section>;
}
