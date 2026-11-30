import { describe, expect, it } from 'vitest';
import { episodeWatchLinks, watchLinks } from './streaming';

describe('watchLinks', () => {
  it('keeps streaming services once each and drops unsafe links', () => {
    const links = watchLinks({
      externalLinks: [
        { site: 'Crunchyroll', url: 'http://www.crunchyroll.com/one-piece', type: 'STREAMING' },
        { site: 'Twitter', url: 'https://twitter.com/x', type: 'SOCIAL' },
        { site: 'YouTube', url: 'https://youtube.com/a', type: 'STREAMING' },
        { site: 'YouTube', url: 'https://youtube.com/b', type: 'STREAMING' },
        { site: 'Bad', url: 'javascript:alert(1)', type: 'STREAMING' },
      ],
    });
    expect(links).toEqual([
      { site: 'Crunchyroll', url: 'https://www.crunchyroll.com/one-piece' },
      { site: 'YouTube', url: 'https://youtube.com/a' },
    ]);
  });

  it('handles missing data', () => {
    expect(watchLinks(null)).toEqual([]);
    expect(watchLinks({})).toEqual([]);
  });
});

describe('episodeWatchLinks', () => {
  const guide = [
    { number: 1, title: 'I am Luffy! The Man Who Will Become Pirate King!' },
    { number: 2, title: 'Enter the Great Swordsman! Pirate Hunter Roronoa Zoro!' },
  ];

  it('links an episode only when its title matches', () => {
    const links = episodeWatchLinks(
      {
        streamingEpisodes: [
          { title: 'Episode 1 - I am Luffy! The Man Who Will Become the Pirate King!', url: 'http://cr.com/1', site: 'Crunchyroll' },
          { title: 'Episode 2 - Something else entirely', url: 'http://cr.com/2', site: 'Crunchyroll' },
        ],
      },
      guide,
    );
    expect([...links.keys()]).toEqual([1]);
    expect(links.get(1)).toEqual({ site: 'Crunchyroll', url: 'https://cr.com/1' });
  });

  it('renumbers a season the service numbers continuously', () => {
    const links = episodeWatchLinks(
      { streamingEpisodes: [{ title: 'Episode 26 - Enter the Great Swordsman! Pirate Hunter Roronoa Zoro', url: 'https://cr.com/26', site: 'Crunchyroll' }] },
      [{ number: 1, title: 'Enter the Great Swordsman! Pirate Hunter Roronoa Zoro!' }],
    );
    expect(links.get(1)?.url).toBe('https://cr.com/26');
  });
});
