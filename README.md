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

## Music on the Gear page

The song is licensed and is not in this repository: `public/assets/music/` is ignored by git. To build
the full site, put an audio file there, then precompute its waveform (needs ffmpeg):

```
node scripts/peaks.mjs public/assets/music/song.mp3
```

and point `data-src` and `data-peaks` in `src/pages/gear.astro` at the two files. Without them the
player shows a flat line and stays silent; everything else works.

## Globe data

`src/scripts/globe-dots.js` holds land dots sampled from Natural Earth 1:50m (public domain) via
world-atlas, packed as base64 Int16 pairs.

## Content and media

The code is MIT licensed (see `LICENSE`). The content is not: the text, photos, project media and the
award photo are © Phan Văn Quốc Tuấn, all rights reserved. Certification badges belong to their
issuers. The desk photo on the Gear page is from [Unsplash](https://unsplash.com) under the Unsplash License.
