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

  if (u.pathname === '/watch') {
    const v = u.searchParams.get('v');
    if (!v || !ID_RE.test(v)) throw new YouTubeUrlError(url, 'missing v param');
    return v;
  }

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
