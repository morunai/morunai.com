# morunai.com

Personal site of Phan Văn Quốc Tuấn, software engineer.

**[morunai.com](https://morunai.com)** · [Blog](https://morunai.com/blog/) · [Gear](https://morunai.com/gear/)

![Homepage: a dot-matrix globe touring the places I have been, with a latitude ruler beside it](docs/home.jpg)

## What's inside

- **A dot-matrix globe.** Land from Natural Earth, drawn on a 2D canvas. It tours 18 places, and a
  latitude ruler beside it puts each one at its real latitude.
- **A dot field behind the page.** The grid is pulled into a well around the cursor while pulses sweep outward.
- **A waveform player on the Gear page.** The peaks are computed ahead of time with ffmpeg, so the
  waveform shows before the audio loads. You can seek with the mouse or the arrow keys.
- **A bento grid of gear** built from one JSON file, with line art for every card.
- **Static output, plain scripts.** Astro is the only dependency. There is no UI framework, and the
  browser runs only plain JavaScript. The animated backgrounds stop when they are off screen or the
  tab is hidden, and stay still with reduced motion.

| Gear page | Hardware |
| --- | --- |
| ![Gear page: the song's waveform across the page, with the player over a desk photo](docs/gear.jpg) | ![A bento grid of hardware cards with line art and specs](docs/hardware.jpg) |

## Run it locally

Needs Node 22.23.4 or newer.

```sh
npm install
npm run dev      # http://localhost:4321
```

| Command | What it does |
| --- | --- |
| `npm run build` | Build the site into `dist/` |
| `npm run preview` | Serve the built `dist/` locally |
| `npm run package` | Build, then zip `dist/` into `morunai-site.zip` for upload |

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
scripts/        Build helpers: package.mjs (zip), peaks.mjs (waveform data)
```

Most edits are data edits:

- **Blog post:** add an entry to `src/data/posts.json`. `featured: true` also shows it on the homepage.
- **Place on the globe:** add it to `src/data/places.json`. The latitude ruler and the counter follow.
- **Gear:** `src/data/gear.json`. The line art for the cards is in `src/data/gear-art.ts`.

## Music on the Gear page

The song is licensed, so it is not in this repository: `public/assets/music/` is ignored by git.
To build the full site, put an audio file there and precompute its waveform (needs ffmpeg):

```sh
node scripts/peaks.mjs public/assets/music/song.mp3
```

Then point `data-src` and `data-peaks` in `src/pages/gear.astro` at the two files. Without them the
player shows a flat line and stays silent. Everything else works.

## Deploy

The site is hosted on cPanel. Run `npm run package`, then upload `morunai-site.zip` to `public_html`
and extract it there.

## Credits and license

- The code is MIT licensed (see `LICENSE`).
- The content is not. The text, photos, project media and the award photo are © Phan Văn Quốc Tuấn, all rights reserved.
- Certification badges belong to their issuers.
- The desk photo on the Gear page is from [Unsplash](https://unsplash.com), under the Unsplash License.
- Globe land data is from Natural Earth 1:50m (public domain), via world-atlas. It is stored in
  `src/scripts/globe-dots.js` as base64 Int16 pairs.
