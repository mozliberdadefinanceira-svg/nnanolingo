import { queryOptions } from "@tanstack/react-query";
import { getLilasOverview } from "./lilas.functions";

export const lilasOverviewQuery = queryOptions({
  queryKey: ["lilas-overview"],
  queryFn: () => getLilasOverview(),
  staleTime: 0,
  retry: false,
});
