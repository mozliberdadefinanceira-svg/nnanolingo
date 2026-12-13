import { queryOptions } from '@tanstack/react-query';
import { getCampaignReport } from './campaign.functions';
import { maputoDay } from './campaign-attribution';

export const campaignQuery = (admin: boolean, day = maputoDay()) => queryOptions({
  queryKey: ['campaign-report', admin, day],
  queryFn: () => getCampaignReport({ data: { admin, day } }),
  staleTime: 0, refetchInterval: 60000, retry: false,
});