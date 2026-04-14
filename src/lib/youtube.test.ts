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
