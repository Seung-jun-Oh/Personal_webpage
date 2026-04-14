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
