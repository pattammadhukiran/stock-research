# Putting Stock Research online

The app is a static site (`npm run build` -> `dist/`). Phase 1 bundles the report
JSON files into the site, so **whoever can open the site can read every report**.
Pick a host with that in mind.

## Option A: Cloudflare Pages + Cloudflare Access (private, free)
Keeps the repo private and puts a login (email one-time code) in front of the site.
1. Create a free Cloudflare account.
2. Workers & Pages -> Create -> Pages -> Connect to Git -> pick `stock-research`.
3. Build command `npm run build`, output folder `dist`, Node 22. Save and deploy.
   You get a `*.pages.dev` address; every push to `main` redeploys.
4. Zero Trust -> Access -> Applications -> Add -> Self-hosted. Application domain =
   your `*.pages.dev` address (and its preview addresses). Policy: Allow, Emails =
   your own email (add others later). Cloudflare Zero Trust has a free plan for small teams; check its current limit.
5. Open the site: Cloudflare asks for your email and sends a code.

## Option B: GitHub Pages (public)
Free GitHub Pages works only on a public repository. That makes the source code and
the reports readable by anyone, and the site has no login.
1. Repo Settings -> General -> Danger zone -> Change visibility -> Public.
2. Settings -> Pages -> Source: GitHub Actions.
3. Actions -> "Deploy to GitHub Pages" -> Run workflow (after that, every push to
   main redeploys on its own).
   Site: https://pattammadhukiran.github.io/stock-research/

Status (31 Dec 2026): live on GitHub Pages; repo is public.

Before making reports public, check SEBI's research analyst rules, since the site
would publish research on listed stocks to anyone.

## Phase 2
Phase 2 moves reports into Supabase behind sign-in, so the site itself no longer
holds them. Either host works for the front end then.
