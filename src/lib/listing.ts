import type { CollectionEntry } from 'astro:content';

type Entry = CollectionEntry<'demos' | 'projects' | 'writings' | 'watchlist'>;

export function sortAndFilter<T extends Entry>(entries: T[]): T[] {
  const isProd = import.meta.env.PROD;
  return entries
    .filter((e) => !isProd || !e.data.draft)
    .sort((a, b) => {
      const t = b.data.date.getTime() - a.data.date.getTime();
      if (t !== 0) return t;
      return a.id.localeCompare(b.id);
    });
}
