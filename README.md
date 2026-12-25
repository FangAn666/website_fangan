# FangAn Portfolio

A personal portfolio and writing website built with Svelte, TypeScript, and
Vite. It includes profile, portfolio, and thoughts pages. Portfolio projects
and thoughts can include image or video media, and the detail pages use
hash-based routes.

The site can show local placeholder content during development or load profile,
portfolio, and thoughts data from Supabase. Content is managed in Supabase;
the website itself is a static frontend.

## Tech stack

- Svelte 5 and TypeScript
- Vite
- Tailwind CSS
- Supabase REST API
- GitHub Pages for hosting

## Run locally

Use Node.js 22, then install dependencies and start the Vite development
server:

```sh
npm ci
npm run dev
```

To check the project and create a production build:

```sh
npm run check
npm run build
npm run preview
```

## Supabase configuration

Create a `.env.local` file in the repository root:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Restart the development server after changing environment variables. When the
variables are not set, the site uses its local placeholder content.

The app reads from the `Profile`, `Portfolio`, and `Thoughts` tables. Configure
appropriate Row Level Security (RLS) policies to allow public reads. The
frontend uses the anon/publishable key, which is included in the public site;
never use a Supabase service-role key here.

The data mappers support the project's current column names, including
`soiceUrl` for profile social links, `Porfolio_uuid` and `soUrls` for portfolio
records, and `thoid` for thought records. Media fields should contain arrays
of objects with a `type` (`image` or `video`) and a `url`.

## Deploy to GitHub Pages

The GitHub Actions workflow in `.github/workflows/deploy.yml` builds and
deploys the site whenever changes are pushed to `main`. To enable it:

1. On GitHub, open the repository's **Settings → Pages**.
2. Set **Build and deployment → Source** to **GitHub Actions**.
3. Open the **Actions** tab and confirm the deployment workflow succeeds.

The site is published at
<https://fangan666.github.io/website_fangan/>.

For live Supabase data, add `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY` as repository Actions variables under
**Settings → Secrets and variables → Actions → Variables**. They are used at
build time. After adding or changing them, run the workflow again by pushing
to `main` or selecting **Run workflow** in the Actions tab.
