# Personal Hub Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a personal archive hub site with Demos / Projects / Writings / Watchlist / About sections, Warm Archive aesthetic, deployed on Vercel.

**Architecture:** Astro v5 static site with Content Collections (Zod-validated frontmatter + MDX bodies) + Tailwind CSS. Static demos hosted under `/demo-run/<slug>/` to avoid collision with `/demos/<slug>` detail pages. Pretendard self-hosted, design tokens in CSS variables referenced by Tailwind theme extension.

**Tech Stack:** Astro v5, @astrojs/mdx, @astrojs/tailwind, @astrojs/rss, @astrojs/sitemap, Tailwind CSS, Zod, vitest (for lib tests), astro-link-checker, Vercel hosting.

**Spec:** `docs/superpowers/specs/2026-04-14-personal-hub-design.md`

---

## File Structure Overview

**New files (창출 순서와 대략적 그룹):**

```
package.json                        # Task 1
astro.config.mjs                    # Task 1
tailwind.config.mjs                 # Task 1
tsconfig.json                       # Task 1
vitest.config.ts                    # Task 2
.gitignore                          # Task 1
README.md                           # Task 1 (minimal)

src/styles/tokens.css               # Task 17 (full) — Task 4 stub
src/styles/global.css               # Task 4 stub, Task 17 polish

src/lib/slug.ts                     # Task 7
src/lib/slug.test.ts                # Task 7
src/lib/youtube.ts                  # Task 8
src/lib/youtube.test.ts             # Task 8

src/content.config.ts               # Task 3 stub, Task 9 full

src/components/Nav.astro            # Task 4
src/components/Footer.astro         # Task 4
src/components/SectionLink.astro    # Task 15
src/components/Card.astro           # Task 11
src/components/WritingListItem.astro# Task 13
src/components/YouTubeThumbnail.astro # Task 12

src/layouts/BaseLayout.astro        # Task 4

src/pages/index.astro               # Task 5 stub, Task 15 full
src/pages/404.astro                 # Task 5 stub, Task 21 polish
src/pages/about.astro               # Task 16
src/pages/demos/index.astro         # Task 5 stub, Task 13 full
src/pages/demos/[...slug].astro     # Task 5 stub, Task 14 full
src/pages/projects/index.astro      # Task 5 stub, Task 13 full
src/pages/projects/[...slug].astro  # Task 5 stub, Task 14 full
src/pages/writings/index.astro      # Task 5 stub, Task 13 full
src/pages/writings/[...slug].astro  # Task 5 stub, Task 14 full
src/pages/writings/rss.xml.ts       # Task 19
src/pages/watchlist/index.astro     # Task 5 stub, Task 13 full

src/content/demos/hello-demo.mdx    # Task 10
src/content/projects/example.mdx    # Task 10
src/content/writings/first-post.mdx # Task 10
src/content/watchlist/sample.mdx    # Task 10

public/demo-run/hello-demo/index.html # Task 10
public/images/og-default.png        # Task 20 (placeholder) 
public/images/thumb-fallback.svg    # Task 12
public/fonts/pretendard/            # Task 18

.github/workflows/ci.yml            # Task 22
```

**Responsibility boundaries:**

- `src/lib/` — pure functions (slug, youtube). Unit-tested with vitest
- `src/content.config.ts` — Zod schemas only. No UI logic
- `src/components/` — presentational Astro components, no data fetching
- `src/pages/` — routes. Fetch collections via `getCollection()`, pass to components
- `src/layouts/BaseLayout.astro` — `<head>`, Nav, Footer, `<slot/>`
- `src/styles/tokens.css` — single source of truth for colors/typography

---

## Phase 1 — Foundation (Tasks 1–6)

Goal at end of phase: `npm run dev` serves a site with all 5 routes + 404 rendering placeholder content, `npm run build` succeeds.

---

### Task 1: Scaffold Astro project with Tailwind and MDX

**Files:**
- Create: `package.json`
- Create: `astro.config.mjs`
- Create: `tailwind.config.mjs`
- Create: `tsconfig.json`
- Create: `.gitignore`
- Create: `README.md`
- Create: `src/env.d.ts`

- [ ] **Step 1: Initialize git repo and commit empty state**

```bash
cd /c/Users/user/Desktop/Seungjun_Personal_Projects/Portfolio
git init
git add docs/
git commit -m "chore: initial spec and plan docs"
```

- [ ] **Step 2: Create `package.json`**

```json
{
  "name": "personal-hub",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "astro": "astro",
    "test": "vitest run",
    "test:watch": "vitest",
    "check:links": "astro-link-checker ./dist"
  },
  "dependencies": {
    "@astrojs/mdx": "^4.0.0",
    "@astrojs/rss": "^4.0.0",
    "@astrojs/sitemap": "^3.2.0",
    "@astrojs/tailwind": "^5.1.2",
    "astro": "^5.0.0",
    "tailwindcss": "^3.4.0",
    "zod": "^3.23.0"
  },
  "devDependencies": {
    "@types/node": "^22.0.0",
    "astro-link-checker": "^1.0.3",
    "typescript": "^5.6.0",
    "vitest": "^2.1.0"
  }
}
```

- [ ] **Step 3: Create `astro.config.mjs`**

```js
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://example.vercel.app', // TODO: update when custom domain connected
  build: { format: 'directory' },
  integrations: [mdx(), tailwind({ applyBaseStyles: false }), sitemap()]
});
```

- [ ] **Step 4: Create `tailwind.config.mjs` (skeleton — tokens come in Task 17)**

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,ts,jsx,tsx,md,mdx}'],
  theme: { extend: {} },
  plugins: []
};
```

- [ ] **Step 5: Create `tsconfig.json`**

```json
{
  "extends": "astro/tsconfigs/strict",
  "include": ["src/**/*", ".astro/types.d.ts"],
  "exclude": ["dist"]
}
```

- [ ] **Step 6: Create `src/env.d.ts`**

```ts
/// <reference types="astro/client" />
```

- [ ] **Step 7: Create `.gitignore`**

```
node_modules
dist
.astro
.vercel
.DS_Store
npm-debug.log*
.env
.env.production
.superpowers/
```

- [ ] **Step 8: Create minimal `README.md`**

```markdown
# Personal Hub

Personal archive hub site. See `docs/superpowers/specs/2026-04-14-personal-hub-design.md`.

## Development

- `npm install`
- `npm run dev`
- `npm run build`
- `npm test`
```

- [ ] **Step 9: Install dependencies**

Run: `npm install`
Expected: installs successfully, creates `package-lock.json` and `node_modules/`

- [ ] **Step 10: Commit**

```bash
git add package.json package-lock.json astro.config.mjs tailwind.config.mjs tsconfig.json .gitignore README.md src/env.d.ts
git commit -m "chore: scaffold astro + tailwind + mdx"
```

---

### Task 2: Add vitest configuration

**Files:**
- Create: `vitest.config.ts`

- [ ] **Step 1: Create `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/lib/**/*.test.ts'],
    environment: 'node'
  }
});
```

- [ ] **Step 2: Verify vitest runs (no tests yet, should exit cleanly)**

Run: `npm test`
Expected: "No test files found" or equivalent, exit code 0 (or 1 depending on vitest version). If it errors on "No test files found", that's fine for now.

- [ ] **Step 3: Commit**

```bash
git add vitest.config.ts
git commit -m "chore: add vitest config for lib tests"
```

---

### Task 3: Stub Content Collections config

**Files:**
- Create: `src/content.config.ts`

- [ ] **Step 1: Create skeleton collections (full schemas come in Task 9)**

```ts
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
```

- [ ] **Step 2: Run `astro sync` to verify collection types generate**

Run: `npx astro sync`
Expected: generates `.astro/types.d.ts` without errors.

- [ ] **Step 3: Commit**

```bash
git add src/content.config.ts
git commit -m "feat: stub astro content collections (demos/projects/writings/watchlist)"
```

---

### Task 4: BaseLayout, Nav, Footer, style stubs

**Files:**
- Create: `src/styles/tokens.css`
- Create: `src/styles/global.css`
- Create: `src/layouts/BaseLayout.astro`
- Create: `src/components/Nav.astro`
- Create: `src/components/Footer.astro`

- [ ] **Step 1: Create stub `src/styles/tokens.css`**

Full palette comes in Task 17; stub values here so Tailwind resolves.

```css
:root {
  --color-bg: #ffffff;
  --color-text: #111111;
  --color-text-muted: #666666;
  --color-surface: #f5f5f5;
  --color-border: #e5e5e5;
  --color-accent: #0066cc;
}
```

- [ ] **Step 2: Create `src/styles/global.css`**

```css
@import './tokens.css';
@tailwind base;
@tailwind components;
@tailwind utilities;

html { background: var(--color-bg); color: var(--color-text); }
body { min-height: 100vh; }
```

- [ ] **Step 3: Create `src/components/Nav.astro`**

```astro
---
const links = [
  { href: '/demos', label: 'Demos' },
  { href: '/projects', label: 'Projects' },
  { href: '/watchlist', label: 'Watchlist' },
  { href: '/writings', label: 'Writings' },
  { href: '/about', label: 'About' }
];
---
<nav class="flex items-center justify-between py-6 px-6 max-w-[920px] mx-auto">
  <a href="/" class="font-bold">Seungjun</a>
  <ul class="flex gap-4 text-sm">
    {links.map(l => <li><a href={l.href}>{l.label}</a></li>)}
  </ul>
</nav>
```

- [ ] **Step 4: Create `src/components/Footer.astro`**

```astro
---
const year = new Date().getFullYear();
---
<footer class="py-8 px-6 max-w-[920px] mx-auto text-sm text-[var(--color-text-muted)]">
  <p>© {year} Seungjun · <a href="https://github.com/">GitHub</a></p>
</footer>
```

- [ ] **Step 5: Create `src/layouts/BaseLayout.astro`**

```astro
---
import '../styles/global.css';
import Nav from '../components/Nav.astro';
import Footer from '../components/Footer.astro';

interface Props {
  title: string;
  description?: string;
}
const { title, description = 'Personal archive hub' } = Astro.props;
---
<!doctype html>
<html lang="ko">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{title}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={Astro.url.href} />
  </head>
  <body class="flex flex-col min-h-screen">
    <Nav />
    <main class="flex-1 px-6 max-w-[680px] mx-auto w-full">
      <slot />
    </main>
    <Footer />
  </body>
</html>
```

- [ ] **Step 6: Commit**

```bash
git add src/styles src/layouts src/components/Nav.astro src/components/Footer.astro
git commit -m "feat: add BaseLayout, Nav, Footer with style stubs"
```

---

### Task 5: Stub all page routes

Each route renders placeholder content so build succeeds. Fully wired in Phase 2.

**Files:**
- Create: `src/pages/index.astro`
- Create: `src/pages/404.astro`
- Create: `src/pages/about.astro`
- Create: `src/pages/demos/index.astro`
- Create: `src/pages/demos/[...slug].astro`
- Create: `src/pages/projects/index.astro`
- Create: `src/pages/projects/[...slug].astro`
- Create: `src/pages/writings/index.astro`
- Create: `src/pages/writings/[...slug].astro`
- Create: `src/pages/watchlist/index.astro`

- [ ] **Step 1: Create `src/pages/index.astro`**

```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
---
<BaseLayout title="Seungjun">
  <h1 class="text-2xl font-bold mt-8">Seungjun</h1>
  <p class="mt-2 text-sm">Placeholder home — filled in Task 15.</p>
</BaseLayout>
```

- [ ] **Step 2: Create `src/pages/404.astro`**

```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
---
<BaseLayout title="404 — Not found">
  <h1 class="text-2xl font-bold mt-8">404</h1>
  <p class="mt-2"><a href="/">Home →</a></p>
</BaseLayout>
```

- [ ] **Step 3: Create `src/pages/about.astro`**

```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
---
<BaseLayout title="About">
  <h1 class="text-2xl font-bold mt-8">About</h1>
  <p class="mt-2">Placeholder — filled in Task 16.</p>
</BaseLayout>
```

- [ ] **Step 4: Create stub list pages for demos/projects/writings/watchlist**

Create `src/pages/demos/index.astro`:

```astro
---
import BaseLayout from '../../layouts/BaseLayout.astro';
---
<BaseLayout title="Demos">
  <h1 class="text-2xl font-bold mt-8">Demos</h1>
  <p class="mt-2">Placeholder list — filled in Task 13.</p>
</BaseLayout>
```

Create `src/pages/projects/index.astro`:

```astro
---
import BaseLayout from '../../layouts/BaseLayout.astro';
---
<BaseLayout title="Projects">
  <h1 class="text-2xl font-bold mt-8">Projects</h1>
  <p class="mt-2">Placeholder list — filled in Task 13.</p>
</BaseLayout>
```

Create `src/pages/writings/index.astro`:

```astro
---
import BaseLayout from '../../layouts/BaseLayout.astro';
---
<BaseLayout title="Writings">
  <h1 class="text-2xl font-bold mt-8">Writings</h1>
  <p class="mt-2">Placeholder list — filled in Task 13.</p>
</BaseLayout>
```

Create `src/pages/watchlist/index.astro`:

```astro
---
import BaseLayout from '../../layouts/BaseLayout.astro';
---
<BaseLayout title="Watchlist">
  <h1 class="text-2xl font-bold mt-8">Watchlist</h1>
  <p class="mt-2">Placeholder list — filled in Task 13.</p>
</BaseLayout>
```

- [ ] **Step 5: Create stub detail pages**

Each of: `src/pages/demos/[...slug].astro`, `src/pages/projects/[...slug].astro`, `src/pages/writings/[...slug].astro`

```astro
---
import BaseLayout from '../../layouts/BaseLayout.astro';

export async function getStaticPaths() {
  return []; // No entries yet — Task 14 wires up collection queries
}
---
<BaseLayout title="Detail">
  <p>Placeholder.</p>
</BaseLayout>
```

- [ ] **Step 6: Verify build succeeds**

Run: `npm run build`
Expected: build succeeds, `dist/` has `index.html`, `404.html`, `about/index.html`, and section index pages. Detail pages generate nothing (empty getStaticPaths).

- [ ] **Step 7: Verify dev server serves all routes**

Run: `npm run dev` in background, then open http://localhost:4321, /demos, /projects, /writings, /watchlist, /about, /nonexistent-page

Each should render its placeholder. Stop dev server.

- [ ] **Step 8: Commit**

```bash
git add src/pages
git commit -m "feat: stub all page routes"
```

---

### Task 6: Verify Phase 1 exit criteria

- [ ] **Step 1: Clean build**

Run: `rm -rf dist && npm run build`
Expected: exit 0, dist contains index.html + section index pages + 404.html + about/index.html

- [ ] **Step 2: Confirm git log is clean**

Run: `git log --oneline`
Expected: 4+ commits (docs, scaffold, vitest, collections, layout, routes)

- [ ] **Step 3: Tag Phase 1 complete**

```bash
git tag phase-1-foundation
```

---

## Phase 2 — Content Ingestion (Tasks 7–16)

Goal at end: all 5 sections render real content from collections. Lib functions tested. Sample content exists for visual verification.

---

### Task 7: `src/lib/slug.ts` — slug validation (TDD)

**Files:**
- Create: `src/lib/slug.ts`
- Create: `src/lib/slug.test.ts`

- [ ] **Step 1: Write failing tests**

```ts
// src/lib/slug.test.ts
import { describe, it, expect } from 'vitest';
import { validateSlug, SlugError } from './slug';

describe('validateSlug', () => {
  it('accepts kebab-case alphanumeric', () => {
    expect(validateSlug('hello-world')).toBe('hello-world');
    expect(validateSlug('foo-123')).toBe('foo-123');
    expect(validateSlug('a')).toBe('a');
  });

  it('rejects uppercase', () => {
    expect(() => validateSlug('Hello')).toThrow(SlugError);
  });

  it('rejects whitespace', () => {
    expect(() => validateSlug('hello world')).toThrow(SlugError);
  });

  it('rejects non-ASCII', () => {
    expect(() => validateSlug('안녕')).toThrow(SlugError);
  });

  it('rejects underscores and dots', () => {
    expect(() => validateSlug('hello_world')).toThrow(SlugError);
    expect(() => validateSlug('hello.world')).toThrow(SlugError);
  });

  it('rejects empty and overlong', () => {
    expect(() => validateSlug('')).toThrow(SlugError);
    expect(() => validateSlug('a'.repeat(61))).toThrow(SlugError);
  });

  it('accepts 60 chars exactly', () => {
    const s = 'a'.repeat(60);
    expect(validateSlug(s)).toBe(s);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL with module not found for `./slug`.

- [ ] **Step 3: Implement `src/lib/slug.ts`**

```ts
export class SlugError extends Error {
  constructor(slug: string, reason: string) {
    super(`Invalid slug "${slug}": ${reason}`);
    this.name = 'SlugError';
  }
}

const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_LEN = 60;

export function validateSlug(slug: string): string {
  if (slug.length === 0) throw new SlugError(slug, 'empty');
  if (slug.length > MAX_LEN) throw new SlugError(slug, `exceeds ${MAX_LEN} chars`);
  if (!SLUG_RE.test(slug)) throw new SlugError(slug, 'must match /^[a-z0-9]+(-[a-z0-9]+)*$/');
  return slug;
}
```

- [ ] **Step 4: Run tests to verify pass**

Run: `npm test`
Expected: PASS all 7 tests.

- [ ] **Step 5: Commit**

```bash
git add src/lib/slug.ts src/lib/slug.test.ts
git commit -m "feat(lib): slug validator with tests"
```

---

### Task 8: `src/lib/youtube.ts` — URL parsing and thumbnails (TDD)

**Files:**
- Create: `src/lib/youtube.ts`
- Create: `src/lib/youtube.test.ts`

- [ ] **Step 1: Write failing tests**

```ts
// src/lib/youtube.test.ts
import { describe, it, expect } from 'vitest';
import { parseYouTubeId, youtubeThumbnailUrl, YouTubeUrlError } from './youtube';

describe('parseYouTubeId', () => {
  it('parses standard watch URL', () => {
    expect(parseYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
  });

  it('parses watch URL with extra params', () => {
    expect(parseYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=30s')).toBe('dQw4w9WgXcQ');
  });

  it('parses youtu.be short URL', () => {
    expect(parseYouTubeId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
  });

  it('parses shorts URL', () => {
    expect(parseYouTubeId('https://www.youtube.com/shorts/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
  });

  it('accepts m.youtube.com', () => {
    expect(parseYouTubeId('https://m.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
  });

  it('rejects playlist-only URL', () => {
    expect(() => parseYouTubeId('https://www.youtube.com/playlist?list=PL12345')).toThrow(YouTubeUrlError);
  });

  it('rejects channel URL', () => {
    expect(() => parseYouTubeId('https://www.youtube.com/@someone')).toThrow(YouTubeUrlError);
  });

  it('rejects non-youtube URL', () => {
    expect(() => parseYouTubeId('https://vimeo.com/12345')).toThrow(YouTubeUrlError);
  });

  it('rejects malformed URL', () => {
    expect(() => parseYouTubeId('not a url')).toThrow(YouTubeUrlError);
  });

  it('rejects watch URL without v param', () => {
    expect(() => parseYouTubeId('https://www.youtube.com/watch')).toThrow(YouTubeUrlError);
  });
});

describe('youtubeThumbnailUrl', () => {
  it('builds hqdefault url', () => {
    expect(youtubeThumbnailUrl('dQw4w9WgXcQ')).toBe('https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg');
  });
});
```

- [ ] **Step 2: Run test to verify fail**

Run: `npm test`
Expected: FAIL with module not found.

- [ ] **Step 3: Implement `src/lib/youtube.ts`**

```ts
export class YouTubeUrlError extends Error {
  constructor(url: string, reason: string) {
    super(`Invalid YouTube URL "${url}": ${reason}`);
    this.name = 'YouTubeUrlError';
  }
}

const ID_RE = /^[A-Za-z0-9_-]{11}$/;
const HOSTS = new Set(['www.youtube.com', 'youtube.com', 'm.youtube.com']);

export function parseYouTubeId(url: string): string {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw new YouTubeUrlError(url, 'not a valid URL');
  }

  if (u.hostname === 'youtu.be') {
    const id = u.pathname.slice(1).split('/')[0];
    if (!ID_RE.test(id)) throw new YouTubeUrlError(url, 'missing or malformed video id');
    return id;
  }

  if (!HOSTS.has(u.hostname)) {
    throw new YouTubeUrlError(url, 'not a youtube host');
  }

  // /watch?v=<id>
  if (u.pathname === '/watch') {
    const v = u.searchParams.get('v');
    if (!v || !ID_RE.test(v)) throw new YouTubeUrlError(url, 'missing v param');
    return v;
  }

  // /shorts/<id>
  const shortsMatch = u.pathname.match(/^\/shorts\/([^\/]+)/);
  if (shortsMatch) {
    const id = shortsMatch[1];
    if (!ID_RE.test(id)) throw new YouTubeUrlError(url, 'malformed shorts id');
    return id;
  }

  throw new YouTubeUrlError(url, 'unsupported URL shape (playlists, channels, embeds not allowed)');
}

export function youtubeThumbnailUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}
```

- [ ] **Step 4: Run tests to verify pass**

Run: `npm test`
Expected: PASS all 11 tests.

- [ ] **Step 5: Commit**

```bash
git add src/lib/youtube.ts src/lib/youtube.test.ts
git commit -m "feat(lib): youtube url parser and thumbnail url builder with tests"
```

---

### Task 9: Full content collection schemas

Adds strict validation, `meta` extension slot, refined types.

**Files:**
- Modify: `src/content.config.ts` (full rewrite)

- [ ] **Step 1: Rewrite `src/content.config.ts`**

```ts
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
```

- [ ] **Step 2: Sync and verify types**

Run: `npx astro sync`
Expected: regenerates types, no errors.

- [ ] **Step 3: Commit**

```bash
git add src/content.config.ts
git commit -m "feat: strict collection schemas with meta slot and youtube validation"
```

---

### Task 10: Sample content (one entry per collection)

Serves as smoke test for schemas and gives visual content for Phase 2+ rendering.

**Files:**
- Create: `src/content/demos/hello-demo.mdx`
- Create: `src/content/projects/example-project.mdx`
- Create: `src/content/writings/first-post.mdx`
- Create: `src/content/watchlist/sample-video.mdx`
- Create: `public/demo-run/hello-demo/index.html`

- [ ] **Step 1: Create `src/content/demos/hello-demo.mdx`**

```mdx
---
title: "Hello Demo"
description: "첫 번째 정적 데모."
demoPath: "/demo-run/hello-demo/"
date: 2026-04-14
---

이 데모는 레이아웃·라우팅을 시각 확인하기 위한 샘플이에요.
```

- [ ] **Step 2: Create `public/demo-run/hello-demo/index.html`**

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Hello Demo</title>
  <style>
    body { font-family: system-ui; display: grid; place-items: center; min-height: 100vh; margin: 0; background: #f5efe6; color: #2a2420; }
    h1 { font-weight: 700; }
  </style>
</head>
<body>
  <main>
    <h1>Hello demo</h1>
    <p>정적 HTML이 그대로 호스팅되는지 확인용.</p>
  </main>
</body>
</html>
```

- [ ] **Step 3: Create `src/content/projects/example-project.mdx`**

```mdx
---
title: "Example Project"
description: "외부 링크 카드 샘플."
date: 2026-04-10
links:
  - type: "github"
    url: "https://github.com/example/example"
  - type: "live"
    url: "https://example.com"
---

배경·역할·배운 점 섹션을 여기에 적어요.
```

- [ ] **Step 4: Create `src/content/writings/first-post.mdx`**

```mdx
---
title: "첫 글"
description: "아카이브 허브 첫 기록."
date: 2026-04-14
tags: ["meta"]
---

여기서부터 글이 쌓여요.
```

- [ ] **Step 5: Create `src/content/watchlist/sample-video.mdx`**

```mdx
---
title: "Sample video"
url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
note: "샘플 항목."
date: 2026-04-14
---
```

- [ ] **Step 6: Build to verify schema validation**

Run: `npm run build`
Expected: succeeds. Collection entries appear in build output logs.

- [ ] **Step 7: Commit**

```bash
git add src/content public/demo-run
git commit -m "feat: sample content per collection + hello-demo static asset"
```

---

### Task 11: `Card.astro` component for Demos/Projects/Watchlist

**Files:**
- Create: `src/components/Card.astro`

- [ ] **Step 1: Create `src/components/Card.astro`**

```astro
---
interface Props {
  href: string;
  title: string;
  description?: string;
  date?: Date;
  thumbnail?: string;
  external?: boolean;
}
const { href, title, description, date, thumbnail, external = false } = Astro.props;
const formatted = date
  ? new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeZone: 'Asia/Seoul' }).format(date)
  : null;
const rel = external ? 'noopener noreferrer' : undefined;
const target = external ? '_blank' : undefined;
---
<a href={href} rel={rel} target={target}
   class="block rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden hover:-translate-y-0.5 transition">
  {thumbnail && (
    <div class="aspect-video bg-[var(--color-surface)]">
      <img src={thumbnail} alt="" loading="lazy" class="w-full h-full object-cover" />
    </div>
  )}
  <div class="p-4">
    <h3 class="text-base font-semibold">{title}</h3>
    {description && <p class="mt-1 text-sm text-[var(--color-text-muted)]">{description}</p>}
    {formatted && <p class="mt-2 text-xs uppercase tracking-wider text-[var(--color-text-muted)]">{formatted}</p>}
  </div>
</a>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/Card.astro
git commit -m "feat: add Card component"
```

---

### Task 12: `YouTubeThumbnail.astro` with fallback

**Files:**
- Create: `public/images/thumb-fallback.svg`
- Create: `src/components/YouTubeThumbnail.astro`

- [ ] **Step 1: Create `public/images/thumb-fallback.svg`**

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180">
  <rect width="320" height="180" fill="#ebe0cc"/>
  <text x="160" y="95" text-anchor="middle" font-family="system-ui" font-size="14" fill="#8a7a68">thumbnail unavailable</text>
</svg>
```

- [ ] **Step 2: Create `src/components/YouTubeThumbnail.astro`**

```astro
---
import { parseYouTubeId, youtubeThumbnailUrl } from '../lib/youtube';

interface Props {
  url: string;
  override?: string;
  alt?: string;
}
const { url, override, alt = '' } = Astro.props;
const src = override ?? youtubeThumbnailUrl(parseYouTubeId(url));
const fallback = '/images/thumb-fallback.svg';
---
<img
  src={src}
  alt={alt}
  loading="lazy"
  class="w-full h-full object-cover"
  onerror={`this.onerror=null;this.src='${fallback}';`}
/>
```

- [ ] **Step 3: Commit**

```bash
git add public/images/thumb-fallback.svg src/components/YouTubeThumbnail.astro
git commit -m "feat: add YouTubeThumbnail with onerror fallback"
```

---

### Task 13: Wire up list pages

Queries the collection, filters drafts in prod, sorts by date desc with slug tiebreak.

**Files:**
- Create: `src/components/WritingListItem.astro`
- Modify: `src/pages/demos/index.astro`
- Modify: `src/pages/projects/index.astro`
- Modify: `src/pages/writings/index.astro`
- Modify: `src/pages/watchlist/index.astro`

- [ ] **Step 1: Create `src/components/WritingListItem.astro`**

```astro
---
interface Props { href: string; title: string; description?: string; date: Date; }
const { href, title, description, date } = Astro.props;
const formatted = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeZone: 'Asia/Seoul' }).format(date);
---
<a href={href} class="block py-4 border-b border-[var(--color-border)]">
  <p class="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">{formatted}</p>
  <h3 class="mt-1 text-base font-semibold">{title}</h3>
  {description && <p class="mt-1 text-sm text-[var(--color-text-muted)]">{description}</p>}
</a>
```

- [ ] **Step 2: Helper — shared list-page logic**

Create `src/lib/listing.ts`:

```ts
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
```

- [ ] **Step 3: Wire up `src/pages/demos/index.astro`**

```astro
---
import { getCollection } from 'astro:content';
import BaseLayout from '../../layouts/BaseLayout.astro';
import Card from '../../components/Card.astro';
import { sortAndFilter } from '../../lib/listing';

const entries = sortAndFilter(await getCollection('demos'));
---
<BaseLayout title="Demos">
  <h1 class="text-2xl font-bold mt-8">Demos</h1>
  {entries.length === 0 ? (
    <p class="mt-4 text-[var(--color-text-muted)]">아직 없어요.</p>
  ) : (
    <div class="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
      {entries.map((e) => (
        <Card
          href={`/demos/${e.id}`}
          title={e.data.title}
          description={e.data.description}
          date={e.data.date}
          thumbnail={e.data.thumbnail}
        />
      ))}
    </div>
  )}
</BaseLayout>
```

- [ ] **Step 4: Wire up `src/pages/projects/index.astro`**

Same shape as demos, but `href={`/projects/${e.id}`}`, title/description/date/thumbnail from `e.data`.

```astro
---
import { getCollection } from 'astro:content';
import BaseLayout from '../../layouts/BaseLayout.astro';
import Card from '../../components/Card.astro';
import { sortAndFilter } from '../../lib/listing';

const entries = sortAndFilter(await getCollection('projects'));
---
<BaseLayout title="Projects">
  <h1 class="text-2xl font-bold mt-8">Projects</h1>
  {entries.length === 0 ? (
    <p class="mt-4 text-[var(--color-text-muted)]">아직 없어요.</p>
  ) : (
    <div class="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
      {entries.map((e) => (
        <Card
          href={`/projects/${e.id}`}
          title={e.data.title}
          description={e.data.description}
          date={e.data.date}
          thumbnail={e.data.thumbnail}
        />
      ))}
    </div>
  )}
</BaseLayout>
```

- [ ] **Step 5: Wire up `src/pages/writings/index.astro`**

```astro
---
import { getCollection } from 'astro:content';
import BaseLayout from '../../layouts/BaseLayout.astro';
import WritingListItem from '../../components/WritingListItem.astro';
import { sortAndFilter } from '../../lib/listing';

const entries = sortAndFilter(await getCollection('writings'));
---
<BaseLayout title="Writings">
  <h1 class="text-2xl font-bold mt-8">Writings</h1>
  {entries.length === 0 ? (
    <p class="mt-4 text-[var(--color-text-muted)]">아직 없어요.</p>
  ) : (
    <div class="mt-6">
      {entries.map((e) => (
        <WritingListItem
          href={`/writings/${e.id}`}
          title={e.data.title}
          description={e.data.description}
          date={e.data.date}
        />
      ))}
    </div>
  )}
</BaseLayout>
```

- [ ] **Step 6: Wire up `src/pages/watchlist/index.astro`**

Watchlist cards link externally (new tab) and use YouTubeThumbnail for image.

```astro
---
import { getCollection } from 'astro:content';
import BaseLayout from '../../layouts/BaseLayout.astro';
import YouTubeThumbnail from '../../components/YouTubeThumbnail.astro';
import { sortAndFilter } from '../../lib/listing';

const entries = sortAndFilter(await getCollection('watchlist'));
const formatDate = (d: Date) => new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeZone: 'Asia/Seoul' }).format(d);
---
<BaseLayout title="Watchlist">
  <h1 class="text-2xl font-bold mt-8">Watchlist</h1>
  {entries.length === 0 ? (
    <p class="mt-4 text-[var(--color-text-muted)]">아직 없어요.</p>
  ) : (
    <div class="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
      {entries.map((e) => (
        <a href={e.data.url} target="_blank" rel="noopener noreferrer"
           class="block rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden">
          <div class="aspect-video">
            <YouTubeThumbnail url={e.data.url} override={e.data.thumbnail} alt={e.data.title} />
          </div>
          <div class="p-4">
            <h3 class="text-base font-semibold">{e.data.title}</h3>
            {e.data.note && <p class="mt-1 text-sm text-[var(--color-text-muted)]">{e.data.note}</p>}
            <p class="mt-2 text-xs uppercase tracking-wider text-[var(--color-text-muted)]">{formatDate(e.data.date)}</p>
          </div>
        </a>
      ))}
    </div>
  )}
</BaseLayout>
```

- [ ] **Step 7: Verify dev render**

Run: `npm run dev`, open each list page — each should show the sample entry from Task 10. Stop dev server.

- [ ] **Step 8: Commit**

```bash
git add src/components/WritingListItem.astro src/lib/listing.ts src/pages/demos/index.astro src/pages/projects/index.astro src/pages/writings/index.astro src/pages/watchlist/index.astro
git commit -m "feat: wire up list pages with collection queries"
```

---

### Task 14: Wire up detail pages (demos, projects, writings)

**Files:**
- Modify: `src/pages/demos/[...slug].astro`
- Modify: `src/pages/projects/[...slug].astro`
- Modify: `src/pages/writings/[...slug].astro`

- [ ] **Step 1: Wire up `src/pages/demos/[...slug].astro`**

```astro
---
import { getCollection, render } from 'astro:content';
import BaseLayout from '../../layouts/BaseLayout.astro';

export async function getStaticPaths() {
  const entries = await getCollection('demos', ({ data }) => !data.draft || !import.meta.env.PROD);
  return entries.map((e) => ({ params: { slug: e.id }, props: { entry: e } }));
}

const { entry } = Astro.props;
const { Content } = await render(entry);
const formatted = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeZone: 'Asia/Seoul' }).format(entry.data.date);
---
<BaseLayout title={entry.data.title} description={entry.data.description}>
  <article class="mt-8">
    <p class="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">{formatted}</p>
    <h1 class="mt-2 text-3xl font-bold">{entry.data.title}</h1>
    <p class="mt-2 text-[var(--color-text-muted)]">{entry.data.description}</p>
    <div class="prose mt-6"><Content /></div>
    <a href={entry.data.demoPath} target="_blank" rel="noopener noreferrer"
       class="inline-block mt-8 px-5 py-3 rounded-md bg-[var(--color-accent)] text-white">
      데모 열기 →
    </a>
  </article>
</BaseLayout>
```

- [ ] **Step 2: Wire up `src/pages/projects/[...slug].astro`**

```astro
---
import { getCollection, render } from 'astro:content';
import BaseLayout from '../../layouts/BaseLayout.astro';

export async function getStaticPaths() {
  const entries = await getCollection('projects', ({ data }) => !data.draft || !import.meta.env.PROD);
  return entries.map((e) => ({ params: { slug: e.id }, props: { entry: e } }));
}

const { entry } = Astro.props;
const { Content } = await render(entry);
const formatted = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeZone: 'Asia/Seoul' }).format(entry.data.date);

const LABELS: Record<string, string> = {
  live: 'Live', github: 'GitHub', writeup: 'Write-up', other: 'Link'
};
---
<BaseLayout title={entry.data.title} description={entry.data.description}>
  <article class="mt-8">
    <p class="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">{formatted}</p>
    <h1 class="mt-2 text-3xl font-bold">{entry.data.title}</h1>
    <p class="mt-2 text-[var(--color-text-muted)]">{entry.data.description}</p>
    <div class="prose mt-6"><Content /></div>
    {entry.data.links.length > 0 && (
      <div class="mt-8 flex flex-wrap gap-2">
        {entry.data.links.map((l) => (
          <a href={l.url} target="_blank" rel="noopener noreferrer"
             class="px-4 py-2 rounded border border-[var(--color-border)] text-sm">
            {l.label ?? LABELS[l.type]}
          </a>
        ))}
      </div>
    )}
  </article>
</BaseLayout>
```

- [ ] **Step 3: Wire up `src/pages/writings/[...slug].astro`**

```astro
---
import { getCollection, render } from 'astro:content';
import BaseLayout from '../../layouts/BaseLayout.astro';

export async function getStaticPaths() {
  const entries = await getCollection('writings', ({ data }) => !data.draft || !import.meta.env.PROD);
  return entries.map((e) => ({ params: { slug: e.id }, props: { entry: e } }));
}

const { entry } = Astro.props;
const { Content } = await render(entry);
const formatted = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeZone: 'Asia/Seoul' }).format(entry.data.date);
---
<BaseLayout title={entry.data.title} description={entry.data.description}>
  <article class="mt-8">
    <p class="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">{formatted}</p>
    <h1 class="mt-2 text-3xl font-bold">{entry.data.title}</h1>
    <div class="prose mt-6"><Content /></div>
    {entry.data.tags && entry.data.tags.length > 0 && (
      <p class="mt-8 text-xs text-[var(--color-text-muted)]">
        {entry.data.tags.map((t) => `#${t}`).join(' · ')}
      </p>
    )}
  </article>
</BaseLayout>
```

- [ ] **Step 4: Verify all detail URLs render**

Run: `npm run dev`. Visit `/demos/hello-demo`, `/projects/example-project`, `/writings/first-post`. Also click "데모 열기" → should open `/demo-run/hello-demo/` in new tab with the Hello demo page. Stop dev server.

- [ ] **Step 5: Commit**

```bash
git add src/pages/demos/\[...slug\].astro src/pages/projects/\[...slug\].astro src/pages/writings/\[...slug\].astro
git commit -m "feat: wire up detail pages with MDX rendering"
```

---

### Task 15: Home page (Minimal Index with counts)

**Files:**
- Create: `src/components/SectionLink.astro`
- Modify: `src/pages/index.astro`

- [ ] **Step 1: Create `src/components/SectionLink.astro`**

```astro
---
interface Props { href: string; label: string; count: number; }
const { href, label, count } = Astro.props;
---
<a href={href} class="flex justify-between py-3 border-b border-[var(--color-border)] hover:text-[var(--color-accent)]">
  <span>{label}</span>
  <span class="text-[var(--color-text-muted)]">{count} →</span>
</a>
```

- [ ] **Step 2: Rewrite `src/pages/index.astro`**

```astro
---
import { getCollection } from 'astro:content';
import BaseLayout from '../layouts/BaseLayout.astro';
import SectionLink from '../components/SectionLink.astro';

const isProd = import.meta.env.PROD;
const count = async (name: 'demos' | 'projects' | 'writings' | 'watchlist') => {
  const entries = await getCollection(name);
  return entries.filter((e) => !isProd || !e.data.draft).length;
};

const [demos, projects, writings, watchlist] = await Promise.all([
  count('demos'), count('projects'), count('writings'), count('watchlist')
]);
---
<BaseLayout title="Seungjun">
  <section class="mt-20">
    <h1 class="text-3xl font-bold">Seungjun</h1>
    <p class="mt-3 text-[var(--color-text-muted)]">개인 아카이브. 만든 것, 쓴 글, 모아둔 것들.</p>
  </section>
  <section class="mt-10">
    <SectionLink href="/demos" label="Demos" count={demos} />
    <SectionLink href="/projects" label="Projects" count={projects} />
    <SectionLink href="/watchlist" label="Watchlist" count={watchlist} />
    <SectionLink href="/writings" label="Writings" count={writings} />
    <SectionLink href="/about" label="About" count={1} />
  </section>
</BaseLayout>
```

- [ ] **Step 3: Verify**

Run: `npm run dev`, open `/`. Each section shows its count (should be 1 each from Task 10 content, About shows 1).

- [ ] **Step 4: Commit**

```bash
git add src/components/SectionLink.astro src/pages/index.astro
git commit -m "feat: home page with section counts (Minimal Index)"
```

---

### Task 16: Flesh out About page

**Files:**
- Modify: `src/pages/about.astro`

- [ ] **Step 1: Rewrite `src/pages/about.astro`**

```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
---
<BaseLayout title="About" description="Seungjun — 개인 아카이브 허브">
  <article class="mt-8 prose">
    <h1>About</h1>
    <p>Seungjun입니다. 만든 것과 쓴 글을 여기 모아둬요.</p>

    <h2>Links</h2>
    <ul>
      <li><a href="https://github.com/">GitHub</a></li>
      <li><a href="mailto:hello@example.com">Email</a></li>
    </ul>
  </article>
</BaseLayout>
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/about.astro
git commit -m "feat: about page"
```

---

## Phase 3 — Design & Polish (Tasks 17–22)

Goal at end: Warm Archive aesthetic fully applied, fonts self-hosted, SEO/feeds set up, CI green.

---

### Task 17: Warm Archive design tokens + Tailwind theme

**Files:**
- Modify: `src/styles/tokens.css` (full replacement)
- Modify: `tailwind.config.mjs`
- Modify: `src/styles/global.css`

- [ ] **Step 1: Replace `src/styles/tokens.css` with full palette**

```css
:root {
  --color-bg: #f5efe6;
  --color-surface: #ebe0cc;
  --color-surface-alt: #dccab0;
  --color-border-strong: #d4c4a8;
  --color-border: #e5d9c0;
  --color-text: #2a2420;
  --color-text-muted: #6b5f55;
  --color-text-meta: #8a7a68;
  --color-accent: #d4845b;
  --color-accent-alt: #7a8a6b;

  --font-sans: 'Pretendard', 'Inter', system-ui, -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
}
```

- [ ] **Step 2: Extend Tailwind theme**

Replace `tailwind.config.mjs`:

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,ts,jsx,tsx,md,mdx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--color-bg)',
        surface: 'var(--color-surface)',
        'surface-alt': 'var(--color-surface-alt)',
        border: 'var(--color-border)',
        'border-strong': 'var(--color-border-strong)',
        text: 'var(--color-text)',
        'text-muted': 'var(--color-text-muted)',
        'text-meta': 'var(--color-text-meta)',
        accent: 'var(--color-accent)',
        'accent-alt': 'var(--color-accent-alt)'
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)']
      }
    }
  },
  plugins: []
};
```

- [ ] **Step 3: Update `src/styles/global.css` for base body styles**

```css
@import './tokens.css';
@tailwind base;
@tailwind components;
@tailwind utilities;

html { background: var(--color-bg); color: var(--color-text); font-family: var(--font-sans); }
body { min-height: 100vh; }
a { color: inherit; text-decoration: none; }
a:hover { color: var(--color-accent); }
code, pre { font-family: var(--font-mono); }

.prose h1, .prose h2, .prose h3 { font-weight: 700; line-height: 1.2; margin-top: 1.5em; }
.prose p { line-height: 1.7; margin-top: 1em; }
.prose a { color: var(--color-accent); text-decoration: underline; }
.prose ul { list-style: disc; padding-left: 1.25rem; margin-top: 1em; }
.prose code { background: var(--color-surface); padding: 0.1em 0.3em; border-radius: 3px; }
.prose pre { background: var(--color-surface); padding: 1em; border-radius: 6px; overflow-x: auto; }
```

- [ ] **Step 4: Verify dev render**

Run: `npm run dev`, check home, each list, each detail. Palette should read as warm beige. Accent color visible on hover.

- [ ] **Step 5: Commit**

```bash
git add src/styles tailwind.config.mjs
git commit -m "style: Warm Archive tokens applied across site"
```

---

### Task 18: Self-host Pretendard + JetBrains Mono

**Files:**
- Create: `public/fonts/pretendard/Pretendard-Regular.subset.woff2`
- Create: `public/fonts/pretendard/Pretendard-SemiBold.subset.woff2`
- Create: `public/fonts/pretendard/Pretendard-Bold.subset.woff2`
- Create: `public/fonts/jetbrains-mono/JetBrainsMono-Regular.woff2`
- Modify: `src/styles/global.css` (add `@font-face` + family fallback)
- Modify: `src/layouts/BaseLayout.astro` (add `<link rel="preload">`)

- [ ] **Step 1: Download Pretendard subset and JetBrains Mono WOFF2 files**

Commands:

```bash
mkdir -p public/fonts/pretendard
mkdir -p public/fonts/jetbrains-mono

# Pretendard subset (Korean+English). Adjust if filenames on their CDN have changed.
curl -L "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/packages/pretendard/dist/public/static-subset/woff2/Pretendard-Regular.subset.woff2" -o public/fonts/pretendard/Pretendard-Regular.subset.woff2
curl -L "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/packages/pretendard/dist/public/static-subset/woff2/Pretendard-SemiBold.subset.woff2" -o public/fonts/pretendard/Pretendard-SemiBold.subset.woff2
curl -L "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/packages/pretendard/dist/public/static-subset/woff2/Pretendard-Bold.subset.woff2" -o public/fonts/pretendard/Pretendard-Bold.subset.woff2

# JetBrains Mono
curl -L "https://github.com/JetBrains/JetBrainsMono/raw/master/fonts/webfonts/JetBrainsMono-Regular.woff2" -o public/fonts/jetbrains-mono/JetBrainsMono-Regular.woff2
```

Expected: Four .woff2 files downloaded. Verify with `ls -la public/fonts/pretendard public/fonts/jetbrains-mono` — each file should be non-zero size.

Note: If these URLs have changed, find the equivalent releases on [Pretendard GitHub](https://github.com/orioncactus/pretendard) and [JetBrainsMono](https://github.com/JetBrains/JetBrainsMono). The subset variants are smaller.

- [ ] **Step 2: Add `@font-face` rules to `src/styles/global.css` (prepend to file)**

```css
@font-face {
  font-family: 'Pretendard';
  font-weight: 400;
  font-style: normal;
  font-display: swap;
  src: url('/fonts/pretendard/Pretendard-Regular.subset.woff2') format('woff2');
}
@font-face {
  font-family: 'Pretendard';
  font-weight: 600;
  font-style: normal;
  font-display: swap;
  src: url('/fonts/pretendard/Pretendard-SemiBold.subset.woff2') format('woff2');
}
@font-face {
  font-family: 'Pretendard';
  font-weight: 700;
  font-style: normal;
  font-display: swap;
  src: url('/fonts/pretendard/Pretendard-Bold.subset.woff2') format('woff2');
}
@font-face {
  font-family: 'JetBrains Mono';
  font-weight: 400;
  font-style: normal;
  font-display: swap;
  src: url('/fonts/jetbrains-mono/JetBrainsMono-Regular.woff2') format('woff2');
}

@import './tokens.css';
@tailwind base;
@tailwind components;
@tailwind utilities;
/* ...rest of file as before... */
```

- [ ] **Step 3: Add preload hints in `BaseLayout.astro`**

Insert inside `<head>` after `<meta name="description">`:

```astro
<link rel="preload" href="/fonts/pretendard/Pretendard-Regular.subset.woff2" as="font" type="font/woff2" crossorigin />
<link rel="preload" href="/fonts/pretendard/Pretendard-SemiBold.subset.woff2" as="font" type="font/woff2" crossorigin />
```

(Only preload body + semibold; bold loads without preload.)

- [ ] **Step 4: Verify**

Run: `npm run dev`. Open devtools Network — confirm Pretendard WOFF2 loads from `/fonts/pretendard/`. Text should render in Pretendard.

- [ ] **Step 5: Commit**

```bash
git add public/fonts src/styles/global.css src/layouts/BaseLayout.astro
git commit -m "style: self-host Pretendard and JetBrains Mono with preload"
```

---

### Task 19: RSS feed for Writings

**Files:**
- Create: `src/pages/writings/rss.xml.ts`

- [ ] **Step 1: Create `src/pages/writings/rss.xml.ts`**

```ts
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
```

- [ ] **Step 2: Verify feed**

Run: `npm run build && npm run preview`. Open http://localhost:4321/writings/rss.xml → XML with one item (first-post).

- [ ] **Step 3: Commit**

```bash
git add src/pages/writings/rss.xml.ts
git commit -m "feat: RSS feed for writings"
```

---

### Task 20: Default OG image + per-page metadata

**Files:**
- Create: `public/images/og-default.png` (placeholder)
- Modify: `src/layouts/BaseLayout.astro` (add OG meta)

- [ ] **Step 1: Create placeholder `public/images/og-default.png`**

Any 1200×630 PNG works as a placeholder. Simplest path: open a design tool, export a 1200×630 canvas filled with `#f5efe6`, save to `public/images/og-default.png`.

If you prefer a CLI one-liner, use ImageMagick if installed:

```bash
mkdir -p public/images
magick -size 1200x630 xc:"#f5efe6" public/images/og-default.png
```

The real OG image design is post-plan follow-up.

- [ ] **Step 2: Modify `src/layouts/BaseLayout.astro` to emit OG tags**

Update Props and `<head>`:

```astro
---
import '../styles/global.css';
import Nav from '../components/Nav.astro';
import Footer from '../components/Footer.astro';

interface Props {
  title: string;
  description?: string;
  image?: string;
}
const { title, description = 'Personal archive hub', image = '/images/og-default.png' } = Astro.props;
const canonical = new URL(Astro.url.pathname, Astro.site ?? Astro.url).toString();
const ogImage = new URL(image, Astro.site ?? Astro.url).toString();
---
<!doctype html>
<html lang="ko">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{title}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={canonical} />

    <link rel="preload" href="/fonts/pretendard/Pretendard-Regular.subset.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/fonts/pretendard/Pretendard-SemiBold.subset.woff2" as="font" type="font/woff2" crossorigin />

    <meta property="og:type" content="website" />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:image" content={ogImage} />
    <meta property="og:url" content={canonical} />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={title} />
    <meta name="twitter:description" content={description} />
    <meta name="twitter:image" content={ogImage} />
  </head>
  <body class="flex flex-col min-h-screen">
    <Nav />
    <main class="flex-1 px-6 max-w-[680px] mx-auto w-full">
      <slot />
    </main>
    <Footer />
  </body>
</html>
```

- [ ] **Step 3: Verify build**

Run: `npm run build`. View `dist/index.html` source — OG tags present with absolute URLs.

- [ ] **Step 4: Commit**

```bash
git add public/images/og-default.png src/layouts/BaseLayout.astro
git commit -m "feat: OG tags and default social image"
```

---

### Task 21: Polish 404 page

**Files:**
- Modify: `src/pages/404.astro`

- [ ] **Step 1: Rewrite `src/pages/404.astro`**

```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
---
<BaseLayout title="404 — 여기엔 없어요" description="페이지를 찾을 수 없어요.">
  <section class="mt-20 text-center">
    <p class="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">404</p>
    <h1 class="mt-2 text-3xl font-bold">여기엔 없어요.</h1>
    <p class="mt-4 text-[var(--color-text-muted)]">찾는 페이지가 사라졌거나 주소가 잘못됐어요.</p>
    <a href="/" class="inline-block mt-8 text-[var(--color-accent)]">Home →</a>
  </section>
</BaseLayout>
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/404.astro
git commit -m "feat: polished 404 page"
```

---

### Task 22: CI workflow

**Files:**
- Create: `.github/workflows/ci.yml`

- [ ] **Step 1: Create workflow**

```yaml
name: CI
on:
  push:
    branches: [main]
  pull_request:

jobs:
  build-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm test
      - run: npm run build
      - run: npm run check:links
```

- [ ] **Step 2: Verify locally**

```bash
rm -rf dist node_modules
npm ci
npm test
npm run build
npm run check:links
```

Expected: all four commands exit 0. `check:links` may flag external URL issues — acceptable if internal links all resolve.

- [ ] **Step 3: Commit**

```bash
git add .github/workflows/ci.yml
git commit -m "ci: build, test, and link-check workflow"
```

- [ ] **Step 4: Tag Phase 3 complete**

```bash
git tag phase-3-polish
```

---

## Post-plan follow-ups (not in this plan)

- Connect GitHub repo to Vercel project — done in Vercel dashboard, not code
- Generate real OG image (replace placeholder in Task 20)
- Custom domain DNS setup
- Real content authoring (Demos, Projects, Writings, Watchlist)

---

## Self-review notes

- Spec §2 directory layout — covered by Tasks 1, 3, 4, 5, 7, 8, 11, 12, 18
- Spec §3 content model — Tasks 9, 10 (sample entries include all required fields)
- Spec §4 pages — Tasks 5 (stubs), 13 (lists), 14 (details), 15 (home), 16 (about), 21 (404), 19 (RSS)
- Spec §5.1 slug rules — Task 7 (validator) + filename-based IDs in Tasks 10/13/14
- Spec §5.2 KST dates — Task 11, 13, 14, 15 use `timeZone: 'Asia/Seoul'`
- Spec §5.3 reserved keys — enforced via `z.strictObject()` in Task 9
- Spec §5.4 image policy — public/ assets (Task 12 fallback, Task 20 OG) separate from src/ (not yet used, but path open for Astro `Image` when real content added)
- Spec §5.5 Pretendard self-host — Task 18
- Spec §6 operational concerns — Task 22 (CI), Task 9 (strict schema fails build)
- Spec §7 testing — Tasks 7, 8 (vitest for lib), Task 22 (CI runs them)
- Spec §10 phasing — Phase 1/2/3 tags at end of Task 6, (16), 22

**Gaps / notes:**
- `sitemap.xml` — automatic via `@astrojs/sitemap` integration added in Task 1; no dedicated task needed
- Pretendard download URLs may need adjustment if upstream paths change; Task 18 Step 1 notes this
- `@astrojs/mdx` is added in Task 1 dependencies; MDX bodies work from Task 10 onward
