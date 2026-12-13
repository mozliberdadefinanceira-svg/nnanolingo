import { queryOptions, useQuery } from "@tanstack/react-query";
import { getAreaInbox } from "./area-notifications.functions";
import { localAccountId } from "./local-account";

export type NotificationArea = "admin" | "partner";
export const areaInboxQuery = (area: NotificationArea, account: string | null) => queryOptions({
  queryKey: ["area-inbox", area, account],
  queryFn: () => getAreaInbox({ data: { area } }),
  refetchInterval: 30000,
  staleTime: 10000,
  retry: false,
});

/** Badge text: the exact count, capped so it never stretches a button. */
export const unreadLabel = (count: number) => (count > 99 ? "99+" : String(count));

export function useAreaInbox(area: NotificationArea, enabled = true) {
  const account = localAccountId();
  return useQuery({ ...areaInboxQuery(area, account), enabled: enabled && !!account && typeof navigator !== "undefined" && navigator.onLine });
}
