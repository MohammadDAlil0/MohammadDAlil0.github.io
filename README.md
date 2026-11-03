# Mohammad Saeed Dalil: portfolio

Live at **https://mohammaddalil0.github.io**.

A static personal site built with [Astro](https://astro.build). There is no server and no database: `npm run build` turns
the Markdown and data files into plain HTML in `dist/`, which any static host can serve for free.

## Run it locally

You need Node.js 22.22 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:4321. The page reloads as you edit files.

## Update the content

| What you want to change                                           | Where                               |
| ----------------------------------------------------------------- | ----------------------------------- |
| Name, headline, links, stats, timeline, skills, about, background | `src/data/profile.ts`               |
| Case studies (one file each)                                      | `src/content/work/*.md`             |
| Colours and fonts                                                 | top of `src/styles/global.css`      |
| Favicon                                                           | `public/favicon.svg`                |
| Social preview image (1200×630)                                   | `public/og.png`                     |
| CV download button                                                | put `cv.pdf` in `public/`, set `cv: '/cv.pdf'` in `src/data/profile.ts` |

### Add a case study

1. Copy `src/content/work/_template.md` to `src/content/work/<short-name>.md`. The file name becomes the URL
   (`/work/<short-name>/`).
2. Fill in the frontmatter. `order: 1` is shown first, as the wide card; renumber the others.
3. Set `draft: false`, run `npm run dev` and check the home page and the case-study page.
4. Commit and push: the site redeploys by itself.

To hide a case study without deleting it, set `draft: true`.

### Regenerate the social preview image

`public/og.png` is the card LinkedIn, X and Slack show when someone shares your link. Its text lives in
`scripts/og-image.html`. After editing it (and after `npm install`, which provides the fonts), render it with Chrome:

```bash
google-chrome --headless=new --hide-scrollbars --allow-file-access-from-files --window-size=1200,630 --virtual-time-budget=3000 --screenshot=public/og.png "file://$PWD/scripts/og-image.html"
```

### Before you publish anything new

You still work at noon, so keep the site free of anything internal:

- no internal hostnames, URLs, GCP project ids, cluster or namespace names;
- no BigQuery dataset/table, Bigtable, bucket or Pub/Sub topic names;
- no colleague names or ticket ids;
- no business numbers (revenue, conversion, traffic, catalog size, costs) unless noon has published them.

Engineering facts are fine: public technologies, architecture, code size, and relative improvements you are happy to
explain in an interview.

## Deploy (GitHub Pages, free)

The repository already contains the GitHub Actions workflow (`.github/workflows/deploy.yml`).

1. Use your personal identity for this repository (your global git email is your work one):

   ```bash
   git config user.email "mohmaddalil5@gmail.com"
   ```

2. On GitHub (account `MohammadDAlil0`), create an empty **public** repository named exactly
   `MohammadDAlil0.github.io`. With that name the site is served at the root, https://mohammaddalil0.github.io.
3. Push:

   ```bash
   git add -A
   git commit -m "First version of the portfolio"
   git remote add origin git@github.com:MohammadDAlil0/MohammadDAlil0.github.io.git
   git push -u origin main
   ```

4. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
5. Wait about a minute (watch the **Actions** tab). The site is live at https://mohammaddalil0.github.io, and every
   push to `main` redeploys it.

If you use another repository name (for example `portfolio`), GitHub serves the site under `/portfolio/`, and you
would have to set `base: '/portfolio'` in `astro.config.mjs` and prefix every internal link. The special name avoids
that.

### Custom domain (optional)

1. Add a file `public/CNAME` containing just the domain (for example `mohammaddalil.dev`).
2. Point the domain's DNS at GitHub Pages
   ([GitHub's guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site)).
3. Change `site` in `astro.config.mjs` and the `Sitemap:` line in `public/robots.txt` to the new address.

### Alternative: Vercel, Netlify or Cloudflare Pages

Import the GitHub repository in their dashboard. They detect Astro automatically (build command `npm run build`,
output folder `dist`). Then change `site` in `astro.config.mjs` to the address they give you, and delete
`.github/workflows/deploy.yml` if you no longer use GitHub Pages.

## Project structure

```
src/
  content/work/       one Markdown file per case study (_template.md is a starting point)
  content.config.ts   the fields a case study can have
  data/profile.ts     everything else on the site
  components/         small building blocks (cards, flow strip, icons, header, footer)
  layouts/Base.astro  the HTML shell: <head>, meta tags, theme
  pages/              index.astro (home), work/[slug].astro (case study), 404.astro
  styles/global.css   design tokens and all styles
public/               files served as-is (favicon, robots.txt, og.png)
scripts/og-image.html the template behind public/og.png
```
