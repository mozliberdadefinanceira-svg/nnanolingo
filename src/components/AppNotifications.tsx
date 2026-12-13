import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAppNotifications } from "@/lib/practice-recovery.functions";
import { localAccountId } from "@/lib/local-account";
export function AppNotifications(){const fetch=useServerFn(getAppNotifications);const{data}=useQuery({queryKey:["app-notifications",localAccountId()],queryFn:()=>fetch(),refetchInterval:15000,enabled:!!localAccountId()&&typeof navigator!=="undefined"&&navigator.onLine});if(!data?.length)return null;return <aside aria-label="Mensagens da equipa" className="mb-4 space-y-2">{data.map(n=><p key={n.id} role="status" className="rounded-2xl border border-primary/25 bg-secondary p-3 text-sm">{n.message}</p>)}</aside>;}
