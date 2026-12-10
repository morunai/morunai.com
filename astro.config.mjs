// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://morunai.com',
  // /blog/ and /gear/ build to blog/index.html and gear/index.html, as on the current host.
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Lets the CSS minifier add -webkit- prefixes (backdrop-filter, masks) for Safari before 18.
  vite: { build: { cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4'] } },
});
