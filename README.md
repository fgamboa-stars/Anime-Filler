# Anime Filler Finder

**Which episodes should I watch? Which can I skip?**

Anime Filler Finder lets you search every anime on [AniList](https://anilist.co) and, for series with a filler guide, see every episode marked as canon, mixed, anime canon or filler. Build a skip-the-filler watch order, filter the episode list, track what you've watched and share any view with a link.

It costs **$0/month** to run: a static site on Vercel, filler guides in a Supabase database (free plan), and a weekly GitHub Action that adds new shows and episodes. No accounts and no paid APIs.

## Features

- **Search every anime on AniList** with autocomplete and typo tolerance (Fuse.js). "narut", "shipp", "blech" and "attak titan" all find the right show — when AniList's own search finds nothing, the app retries with a fuzzy-corrected title.
- **Anime details** from AniList: description, genres, studios, score, popularity, episode count, status, season, dates, cover and banner art.
- **Filler guides for 212 series (348 seasons, 14,977 episodes, as of November 2026)**. Hand-curated guides with story arcs for Naruto, Naruto Shippuden, Boruto, Bleach, the Dragon Ball family, My Hero Academia, Jujutsu Kaisen, Demon Slayer, Attack on Titan, Black Clover, Hunter x Hunter (1999 and 2011), Fairy Tail, Gintama, Inuyasha, Yu Yu Hakusho, Rurouni Kenshin, Fullmetal Alchemist (2003) and Brotherhood, Katekyo Hitman Reborn!, D.Gray-man, Soul Eater, Shaman King (2021), Sailor Moon, Death Note, Tokyo Ghoul, Sword Art Online, The Seven Deadly Sins, Haikyu!!, Blue Exorcist, Chainsaw Man, Spy x Family (seasons 1–2), Dr. Stone, Fire Force, Tokyo Revengers, Vinland Saga, Kaiju No. 8, Pokémon, Yu-Gi-Oh! Duel Monsters, Toriko and Beelzebub (every episode grouped into story arcs, or seasons and episode blocks for mostly episodic shows). Plus about 150 more imported from AnimeFillerList with the [helper](docs/IMPORTING_DATA.md#importing-from-animefillerlist-helper), such as JoJo's Bizarre Adventure, Code Geass, Mob Psycho 100, One-Punch Man, Neon Genesis Evangelion, Slam Dunk and Kuroko's Basketball; these classify every episode but have no arcs yet. Finished shows are imported automatically; two still-airing shows, One Piece and Detective Conan, are kept up to date every week (`npm run afl:airing`, configured in `data/afl/airing.json`). Shows that AniList splits into seasons get one guide per season, grouped by franchise with a season switcher. Still-airing shows note when AniList has newer episodes than the guide covers.
- **Episode filters** by type, arc, title/number, watched state and sort order.
- **URL-shareable views**: every filter lives in the query string, so refresh, bookmarks, deep links and back/forward work. "Share current view" copies the link.
- **Canon watch order generator**: WATCH and SKIP ranges, optional mixed/anime-canon episodes, per-arc scope, time saved, and "Copy watch order".
- **Where to watch**: each anime page lists the official streaming services AniList knows about (Crunchyroll, Netflix, Hulu and others), and episodes get a direct watch link when AniList has one whose title matches the guide.
- **Watch progress** saved in `localStorage`: tick episodes, "mark up to here", completion percentage and continue watching.
- **Arc pages** with filler percentage and a canon-only link for each arc.
- **Discover**: every filler guide in one place, with category tabs (*All guides*, *No filler*, *Highest rated*, *Long-running* for 100+ episodes, *Short series* for 26 or fewer) and genre filters taken from AniList. *No filler* has two lists: *Verified* (guides with zero filler episodes) and *Likely* (finished TV series of 26 episodes or fewer without a guide yet, fetched live from AniList and labelled as an estimate). Anime pages without a guide say "likely has no filler" when that rule applies.
- **Filler rankings** at the bottom of the home page: most and least filler (from local datasets; anime-original series, which AnimeFillerList marks 100% filler, are left out and explained on their own pages). Each ranking is a window whose buttons work: – minimizes, □ shows the top 20, × minimizes too; the state is remembered.
- **Clear coverage badges**: "Filler data available" or "Filler data coming soon". Anime without a guide still show full AniList details plus a notice.
- **Add new anime without code changes**: import a CSV and the episode list, filters, watch order, progress and arc pages appear automatically.
- Dark, responsive, keyboard-accessible UI with skeleton loaders and lazy-loaded routes.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | React 18, TypeScript, Vite |
| Styling | Tailwind CSS v4, shadcn/ui-style components (Radix Slot, CVA), Lucide icons |
| Routing | React Router 7 (React 18 compatible) |
| State | Zustand (persisted to `localStorage`) |
| Search | Fuse.js over AniList results and local datasets |
| Data | AniList GraphQL API (metadata, streaming links) + filler guides in Supabase (Postgres, read-only to the public), with the JSON datasets in `src/data/` built in as a fallback |
| Updates | GitHub Actions, weekly (`.github/workflows/weekly-sync.yml`) |
| Tests | Vitest, React Testing Library, jsdom |
| Hosting | Vercel free tier (static) |

## Installation

Requires Node.js 22 (the version Vercel builds with; 20.19+ also works locally).

```bash
git clone https://github.com/fgamboa-stars/Anime-Filler.git
cd Anime-Filler
git checkout Version-One
npm install
cp .env.example .env   # optional — the default AniList endpoint is built in
```

## Running locally

```bash
npm run dev            # start the dev server at http://localhost:5173
npm test               # run the test suite once
npm run build          # type-check and build to dist/
npm run preview        # serve the production build
```

Data scripts:

```bash
npm run import:csv -- path/to/file.csv --anilist-id 269   # import filler data
npm run data:index                                       # rebuild src/data/index.json
npm run data:validate                                    # check datasets and catalog
npm run afl:airing                                       # add new episodes of airing shows
npm run supabase:seed                                    # sync guides to Supabase (needs SUPABASE_SYNC_TOKEN)
```

## Project structure

```
Anime-Filler/
├── src/
│   ├── components/       Shared UI (ui/ holds shadcn-style primitives, layout/ the app shell)
│   ├── features/         Feature modules: search, episodes, watch-order, progress, arcs, anime
│   ├── pages/            Route components (lazy-loaded)
│   ├── services/         AniList client, Supabase client, cache, dataset loader
│   ├── store/            Zustand stores (progress, preferences)
│   ├── hooks/            Generic hooks (async, debounce, clipboard, data)
│   ├── data/             index.json catalog, anime/<slug>.json datasets, popular titles
│   ├── utils/            Dataset helpers shared with the scripts, cn()
│   ├── types/            Shared TypeScript types
│   └── test/             Test setup and page-level tests
├── scripts/              CSV import, AnimeFillerList sync, Supabase seeding, validation (run with tsx)
├── supabase/             Database migrations (tables, catalog view, sync function)
├── .github/workflows/    Weekly data sync
├── data/                 Seed CSVs and an example import file
├── public/               Static assets
└── docs/                 Architecture, data import and deployment guides
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md): how metadata and filler data fit together
- [Importing data](docs/IMPORTING_DATA.md): add a new anime from a CSV
- [Deployment](docs/DEPLOYMENT.md): ship to Vercel for free
- [Supabase](docs/SUPABASE.md): the database, the weekly sync and how to rotate its token
- [Episode classifier](classifier/README.md): optional separate service that predicts classifications for newly imported episodes

## Deployment

The app is a static site that reads its guides from Supabase at runtime. Import the repository into Vercel, keep the defaults (framework: Vite, build: `npm run build`, output: `dist`) and deploy. `vercel.json` adds SPA rewrites and caching headers. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Data sources

- Anime metadata, ratings and artwork: [AniList](https://anilist.co) GraphQL API (no key required; ~30 requests/minute, which the client caches around).
- Episode classifications: compiled from [AnimeFillerList](https://www.animefillerlist.com). Each dataset's totals were checked against the site's published filler counts.
- Story arcs: each series' fan wiki and Wikipedia; Gintama's arcs come from a MyAnimeList community guide (Gintama is mostly episodic, so many episodes are standalone).
- Multi-season shows (Fairy Tail, My Hero Academia, Attack on Titan, Demon Slayer, Jujutsu Kaisen, Gintama, Inuyasha, Dragon Ball Z Kai) are split to match AniList's separate entries and renumbered from 1 per season; each guide's source note gives the original overall episode range. Specials and OVAs that AniList lists separately (e.g. Dragon Ball GT: A Hero's Legacy, the Rurouni Kenshin OVAs) are not included.
- Where to watch: AniList's official streaming links per anime and per episode.
- Still-airing shows (One Piece, Detective Conan) get new episodes every week from AnimeFillerList (see [docs/IMPORTING_DATA.md](docs/IMPORTING_DATA.md#still-airing-shows)). Corrections are welcome as CSV updates.

## Future enhancements

Good candidates next:

- More filler guides and story arcs for the imported shows
- Optional accounts and cross-device progress sync
- Community contributions and a review queue for corrections
- An admin dashboard for imports
- Server-side search, if traffic ever needs it
- Privacy-friendly analytics and reporting
- Multi-user features such as shared watch parties
