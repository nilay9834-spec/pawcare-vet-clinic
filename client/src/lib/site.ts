import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { getSiteContent, type SiteContent } from '@/lib/api';

export const siteQuery = queryOptions({ queryKey: ['site', 'content'], queryFn: () => getSiteContent() });
export const useSite = () => useSuspenseQuery(siteQuery).data;

export type { SiteContent };
