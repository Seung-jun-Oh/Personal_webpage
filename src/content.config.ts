import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { parseYouTubeId } from './lib/youtube';

const meta = z.record(z.unknown()).optional();

const demoPathRe = /^\/demo-run\/[a-z0-9]+(-[a-z0-9]+)*\/$/;

const demos = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/demos' }),
  schema: z.strictObject({
    title: z.string().min(1),
    description: z.string().min(1),
    demoPath: z.string().regex(demoPathRe, {
      message: 'demoPath must match /demo-run/<kebab-slug>/'
    }),
    date: z.date(),
    thumbnail: z.string().optional(),
    draft: z.boolean().default(false),
    meta
  })
});

const linkType = z.enum(['live', 'github', 'writeup', 'other']);
const projectLink = z.strictObject({
  type: linkType,
  url: z.string().url(),
  label: z.string().optional()
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/projects' }),
  schema: z.strictObject({
    title: z.string().min(1),
    description: z.string().min(1),
    date: z.date(),
    thumbnail: z.string().optional(),
    links: z.array(projectLink).default([]),
    draft: z.boolean().default(false),
    meta
  })
});

const writings = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/writings' }),
  schema: z.strictObject({
    title: z.string().min(1),
    description: z.string().optional(),
    date: z.date(),
    tags: z.array(z.string()).optional(),
    draft: z.boolean().default(false),
    meta
  })
});

const watchlist = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/watchlist' }),
  schema: z.strictObject({
    title: z.string().min(1),
    url: z.string().url().refine(
      (url) => {
        try { parseYouTubeId(url); return true; } catch { return false; }
      },
      { message: 'url must be a supported YouTube watch/shorts/youtu.be URL' }
    ),
    note: z.string().optional(),
    date: z.date(),
    thumbnail: z.string().optional(),
    tags: z.array(z.string()).optional(),
    draft: z.boolean().default(false),
    meta
  })
});

export const collections = { demos, projects, writings, watchlist };
