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
