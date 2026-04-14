import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const demos = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/demos' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    demoPath: z.string(),
    date: z.date(),
    draft: z.boolean().default(false)
  })
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.date(),
    draft: z.boolean().default(false)
  })
});

const writings = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/writings' }),
  schema: z.object({
    title: z.string(),
    date: z.date(),
    draft: z.boolean().default(false)
  })
});

const watchlist = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/watchlist' }),
  schema: z.object({
    title: z.string(),
    url: z.string().url(),
    date: z.date(),
    draft: z.boolean().default(false)
  })
});

export const collections = { demos, projects, writings, watchlist };
