import { useMemo } from 'react';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { getSiteContent, type SiteContent } from '@/lib/api';
import snapshot from './snapshot.json';

const KEY = 'pawcare:site:v1';

/** Content we can show at once: this browser's last copy, else the one saved at build time. */
function savedContent(): SiteContent | undefined {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as SiteContent;
  } catch { /* storage blocked or damaged: use the build copy */ }
  return (snapshot as SiteContent | null) ?? undefined;
}

async function freshContent() {
  const data = await getSiteContent();
  // Booked times change too often to keep.
  try { localStorage.setItem(KEY, JSON.stringify({ ...data, taken: [] })); } catch { /* ignore */ }
  return data;
}

export const siteQuery = queryOptions({
  queryKey: ['site', 'content'],
  queryFn: freshContent,
  initialData: savedContent,
  initialDataUpdatedAt: 0, // treat the saved copy as old, so live data is fetched straight away
});
export const useSite = (): SiteContent => {
  const data = useSuspenseQuery(siteQuery).data;
  // A copy saved by an older version of the site may lack newer fields.
  return useMemo(() => (data.articles ? data : { ...data, articles: [] }), [data]);
};

export type { SiteContent };
