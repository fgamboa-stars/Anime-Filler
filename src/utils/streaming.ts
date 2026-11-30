import type { MediaDetail } from '@/services/anilist';
import { episodeTitlesMatch } from '@/utils/titleWords';

export interface WatchLink {
  site: string;
  url: string;
}

/** Only real web links; AniList's http:// links are upgraded to https://. */
function safeUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    url.protocol = 'https:';
    return url.toString();
  } catch {
    return null;
  }
}

/** Official streaming services AniList lists for this anime, one link per service. */
export function watchLinks(media: Pick<MediaDetail, 'externalLinks'> | null): WatchLink[] {
  const seen = new Set<string>();
  const out: WatchLink[] = [];
  for (const link of media?.externalLinks ?? []) {
    const url = safeUrl(link.url);
    if (link.type !== 'STREAMING' || !url || !link.site || seen.has(link.site.toLowerCase())) continue;
    seen.add(link.site.toLowerCase());
    out.push({ site: link.site, url });
  }
  return out;
}

/**
 * Direct episode links, keyed by the guide's episode number. A link is used only when its
 * title matches the guide's title for that number, so a season numbered differently on the
 * streaming service never points at the wrong episode.
 */
export function episodeWatchLinks(
  media: Pick<MediaDetail, 'streamingEpisodes'> | null,
  episodes: { number: number; title: string }[],
): Map<number, WatchLink> {
  const parsed: { n: number; title: string; link: WatchLink }[] = [];
  for (const e of media?.streamingEpisodes ?? []) {
    const m = e.title?.match(/^\s*(?:episode|ep\.?)\s*(\d+)\s*[-–—:.]\s*(.+?)\s*$/i);
    const url = safeUrl(e.url);
    if (m && url) parsed.push({ n: Number(m[1]), title: m[2], link: { site: e.site || 'Watch', url } });
  }
  const out = new Map<number, WatchLink>();
  if (!parsed.length) return out;
  const byNumber = new Map(episodes.map((e) => [e.number, e.title]));
  // Services number some later seasons continuously; try as listed, then renumbered from 1.
  const lowest = Math.min(...parsed.map((p) => p.n));
  for (const offset of lowest > 1 ? [0, lowest - 1] : [0]) {
    for (const p of parsed) {
      const n = p.n - offset;
      const title = byNumber.get(n);
      if (title && !out.has(n) && episodeTitlesMatch(p.title, title)) out.set(n, p.link);
    }
  }
  return out;
}
