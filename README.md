# JCS Technologies website

The public website is a static React and TypeScript application built with Vite and Tailwind CSS. Approved articles are stored in the Git-controlled registry at `src/lib/published-insights.json`. There is no active online administration or publishing API, and the website does not require a database connection.

## Local development and build

Use Node 24.x and npm, matching the existing Vercel Node 24 configuration. Install from the lockfile with `npm ci`, then run:

- `npm run dev` — local development
- `npm run type-check` — TypeScript verification
- `npm test -- --run` — regression tests
- `npm run build:vite` — static production output in `dist/client`
- `node scripts/verify-static-release.mjs` — static output and local route contract
- `npm run preview` — local visual review only; Vite's preview may differ from Vercel's native HTTP status behavior.

See [PUBLISHING.md](PUBLISHING.md) for article conversion, approval, verification and safe recovery. Vercel serves explicit generated HTML pages using clean URLs and its native 404 behavior. No broad SPA rewrite is used.

Existing database records, migrations, and prior source history are retained separately. The old copied project directory is excluded from Vercel uploads. Do not use old administration instructions or restore prior server-enabled public deployments. Deployment requires separate owner approval.
