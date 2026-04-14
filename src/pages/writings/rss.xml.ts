import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

export async function GET(context: { site?: URL }) {
  const entries = (await getCollection('writings', ({ data }) => !data.draft))
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());

  return rss({
    title: 'Seungjun · Writings',
    description: '글 모음',
    site: context.site ?? 'https://example.vercel.app',
    items: entries.map((e) => ({
      title: e.data.title,
      pubDate: e.data.date,
      description: e.data.description,
      link: `/writings/${e.id}/`
    }))
  });
}
