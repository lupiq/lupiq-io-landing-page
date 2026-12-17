# lupiq.io

English engineering playground. Static Astro on GitHub Pages. Use Node 26.15.0 and pnpm 12.29.0.

Run `pnpm install` then `pnpm dev`. Run `pnpm build` before `pnpm preview` or `pnpm test:e2e`.
Install browser dependencies with `pnpm exec playwright install chrome firefox webkit`.

## Editing

- Add a Markdown file under `src/content/work/` following relwolf.md. Order controls position. Only relwolf mounts the local simulation.
- Copy `src/content/blog/example.md` to a unique kebab-case filename, set title, description, date (UTC), optional updated date, author, tags and cover path. Set draft to false to publish. Future dates become eligible on the next build after that date. The first visible post enables the blog index, navigation and homepage previews.
- Legal Markdown lives in `src/content/legal/`. Keep the privacy statement consistent with hosting and local theme storage.
- Media is served locally. The glass brackets come from lupiq.com’s playground. Higgsfield Nano Banana 3 generated the pipeline still, then HappyWan animated it for five seconds at 1080p. Keep H.264 encodes seekable with short keyframe intervals and a matching WebP fallback.

## Checks and releases

Run `pnpm check:version`, `pnpm format:check`, `pnpm lint`, `pnpm check`, `pnpm test`, `pnpm build` and `pnpm test:e2e`. Husky formats staged files, lints the workspace and checks Conventional Commits with sentence-case subjects and camelCase or UPPERCASE scopes.

Squash with a title such as `feat(playground): Add release simulator`. On main, relwolf uses RELWOLF_APP_CLIENT_ID and RELWOLF_APP_PRIVATE_KEY to open the release PR. Features bump minor, fixes, style and performance bump patch, breaking changes bump major. Dependency and refactoring changes wait. Merge the release PR to tag the synchronized package and footer versions. Use the Release workflow’s release-as input for overrides.

Stable tags in main history and manual deployment runs publish the checked dist artifact. Configure GitHub Pages for Actions and lupiq.io. Keep the CNAME, robots, sitemap and canonical URLs.
