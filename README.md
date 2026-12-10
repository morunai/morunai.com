# morunai.com

Personal site of Phan Văn Quốc Tuấn, built with [Astro](https://astro.build) as a fully static site.

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies (Node 22.23.4 or newer) |
| `npm run dev` | Local dev server at http://localhost:4321 |
| `npm run build` | Build the site into `dist/` |
| `npm run preview` | Serve the built `dist/` locally |
| `npm run package` | Build, then zip `dist/` into `morunai-site.zip` |

## Deploy

The site is hosted on cPanel. Run `npm run package` and upload `morunai-site.zip` to `public_html`,
then extract it there. The build keeps the same URLs as before: `/`, `/blog/` and `/gear/`.

## Where things live

```
src/
  data/         Content: places, projects, experience, posts, certifications, gear
  pages/        index.astro (/), blog.astro (/blog/), gear.astro (/gear/)
  layouts/      Base.astro: head, meta and nav for every page
  components/   Nav, Icon, PostList, GearCell, and the homepage sections in home/
  styles/       base.css (shared), effects.css (vignette, grain, spotlight), one file per page
  scripts/      Browser scripts: globe, dot fields, waveform player, scrollspy, terminal
public/assets/  Images, video and audio, served as is
```

Most edits are data edits:

- A new blog post: add an entry to `src/data/posts.json` (`featured: true` also shows it on the homepage).
- A new place on the globe: add it to `src/data/places.json`. The latitude ruler and the counter follow.
- Gear: `src/data/gear.json`. Card line art is in `src/data/gear-art.ts`.

## Globe data

`src/scripts/globe-dots.js` holds land dots sampled from Natural Earth 1:50m (public domain) via
world-atlas, packed as base64 Int16 pairs.
