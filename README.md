# Andjamix — Portfolio Website

A cinematic, scroll-driven personal portfolio for **Jésus Farel Calvin Andjandji (Andjamix)**, Data Analyst & Data Engineer based in Accra, Ghana.

**Live website:** https://andjamix.co.uk

---

## Project Overview

A single-page, full-screen portfolio where a short film plays in sync with the scroll position. As the visitor scrolls, the film is scrubbed frame-by-frame while content sections (Intro, About, Work, Skills, Resume, Contact) fade in and out over the footage. The layout, typography and motion are fully responsive across desktop, tablet and mobile.

## Purpose & Objectives

- Present the creator's data analytics and data engineering work in a memorable, professional way.
- Provide a fast, self-contained static site that is simple to host and maintain.
- Showcase real project visuals, a downloadable resume, and clear contact channels.
- Be discoverable and shareable (SEO metadata, Open Graph, sitemap, structured data).

## Technologies Actually Used

- **HTML5** — semantic single-page structure (`site/index.html`).
- **CSS3** — layout, glass panels, animations, responsive breakpoints (`site/style.css`).
- **Vanilla JavaScript** — scroll-to-film mapping, DOM rendering, lightbox, preloader (`site/app.js`, `site/config.js`). No framework.
- **Google Fonts** — Anton and Inter.
- **FFmpeg** — assembles the hero film from source clips and produces web/mobile encodes and poster (`build_film.bat`, `build_film.sh`).
- **Netlify** — static hosting, free automatic HTTPS, redirects and cache/security headers (`netlify.toml`).
- **Git & GitHub** — version control and source backup.

## Main Features

- Scroll-synchronised hero film (desktop 1080p, mobile 720p) with a fast poster.
- Animated sections: Intro, About, Work, Skills, Resume, Contact.
- Filter-free frosted-glass panels and a scroll progress bar.
- Project gallery with a keyboard-accessible lightbox.
- Downloadable PDF resume.
- Responsive design tuned for desktop, tablet (768×1024) and mobile.
- SEO: descriptive title/meta, canonical URL, Open Graph & Twitter cards, `favicon.svg`, `sitemap.xml`, `robots.txt`, and JSON-LD structured data (Person + WebSite).

## Development & Deployment Process

1. **Content** is data-driven from `site/config.js` (profile, projects, skills, resume, contact, film timeline).
2. **Film build (optional):** place clips in `clips/` and run `build_film.bat` (Windows) or `build_film.sh` (bash) to regenerate `film_master.mp4` and the web encodes in `site/media/`.
3. **Preview locally:** open `site/index.html` via any static file server (the film is fetched at runtime, so serve over HTTP rather than `file://`).
4. **Deploy:** the publish directory is `site/` (see `netlify.toml`). Deploy to Netlify with the CLI:
   - Preview: `netlify deploy --dir site`
   - Production: `netlify deploy --dir site --prod`
5. **Domain & HTTPS:** `andjamix.co.uk` (primary) and `www.andjamix.co.uk` (alias) are managed by Netlify with automatic Let's Encrypt certificates. DNS is hosted at LCN.

## Screenshots

_Add screenshots of the hero, work, and contact sections here (e.g. store PNGs under `docs/` and reference them)._

| Section | Preview |
|---------|---------|
| Hero / Intro | _to be added_ |
| Work | _to be added_ |
| Contact | _to be added_ |

## Live Website

https://andjamix.co.uk

## Author / Role

Created, designed and developed by **Jésus Farel Calvin Andjandji (Andjamix)** — Data Analyst & Data Engineer.

- LinkedIn: https://www.linkedin.com/in/icalvinstudio
- Email: equipe@andjamix.com