# Plan: Pages + Blog SEO via Pages CMS (Test on Own Site)

## Goal
Akomodir SEO specialist edit meta data pages & blog post tanpa edit kode `.astro`, langsung bisa dites di site sendiri. Validasi via `npm run build` + cek meta tag & sitemap.

Keputusan user (final):
- Pages scope: 7 halaman utama (home + 4 produk + bengkel + blog index).
- Artikel: reuse koleksi `blog` yang ada (`src/content/blog`, route `/blog/[slug]`), bukan buat `articles` baru.
- Pages: JSON override + fallback (aman), bukan full CMS-driven.
- Head: perluas `BaseLayout.astro` yang ada, bukan buat `SeoHead.astro` baru.
- Field: set lengkap OG + canonical + noindex di kedua koleksi.

## Kontradiksi Brief vs Realita (diselesaikan)
- Brief minta `src/content/config.ts`, `src/content/pages`, `src/content/articles`, `SeoHead.astro`, route `insights/[slug]`.
- Realita: config di `src/content.config.ts`, konten di `src/content/blog` (19 artikel, format `yaml-frontmatter`), SEO inline di `src/layouts/BaseLayout.astro`, route `/blog/[slug]`, sitemap via `@astrojs/sitemap` + custom `src/pages/sitemap.xml.ts` alias.
- Plan ini menyesuaikan brief ke realita. Tidak buat `articles`/`insights`/`SeoHead.astro` agar tidak duplikat.

## Task 1 — Koleksi `pages` (JSON override)
1. Buat dir `src/content/pages/`.
2. Di `src/content.config.ts`: tambah koleksi `pages` via `glob({ pattern: '*.json', base: './src/content/pages' })` dengan schema Zod:
   - `pageTitle: z.string()` (label internal, opsional dipakai fallback)
   - `seo: z.object({ metaTitle, metaDescription, ogTitle, ogDescription, ogImage, canonicalUrl, noindex })` — semua optional kecuali `noindex` default `false`.
3. Buat 7 starter JSON: `home.json`, `asuransi-mobil.json`, `asuransi-properti.json`, `asuransi-travel.json`, `asuransi-bisnis.json`, `bengkel-rekanan-asuransi-mobil.json`, `blog-index.json`. Isi awal kosong/`noindex:false` + `metaTitle/metaDescription` diisi dari nilai hardcoded saat ini agar CMS langsung menampilkan nilai yang bisa diedit.
4. Di `.pages.yml`: tambah koleksi `pages` (`path: src/content/pages`, `format: json`, `extension: json`) dengan field mirror schema di atas (label Indonesia, help text 50-60 / 150-160 char, `ogImage` type `image` output `/uploads`).

## Task 2 — Perluas koleksi `blog` (tanpa migrasi)
1. `src/content.config.ts` — tambah ke schema `blog`: `ogTitle?`, `ogDescription?`, `ogImage?` (string path), `canonicalUrl?`, `noindex?: boolean default false`. Pertahankan semua field existing (`title, excerpt, tldr, metaTitle, metaDescription, category, topic, date, dateModified, readTime, bullets, order, featured, draft, cover, coverAlt, imagePosition`).
2. `.pages.yml` koleksi `blog` existing — tambah 5 field setelah `metaDescription`: `ogTitle`, `ogDescription`, `ogImage` (image), `canonicalUrl`, `noindex` (boolean). Jangan ubah `filename`, `view`, `path`, `format`.
3. Tidak buat artikel contoh baru — pakai 19 artikel existing sebagai fixture test. Pastikan schema tetap optional sehingga build lama lolos.

## Task 3 — Head & wiring (`BaseLayout` + helper)
1. Perluas props `BaseLayout.astro`: tambah `ogTitle?`, `ogDescription?`, `canonicalUrl?` (override manual). Logic resolve:
   - `resolvedTitle = ogTitle ?? title`; `resolvedDesc = ogDescription ?? description`
   - `canonical = canonicalUrl ?? Astro.site + Astro.url.pathname`
   - `robots = noindex ? noindex,nofollow : index,follow`
   - `og:type` tetap `article` vs `website` via `schemaType`; `og:title/description/image`, `twitter:*`, `article:published_time/modified_time` ikut nilai resolved.
   - `Schema.astro` tetap terima `title/description` resolved (tidak perlu ubah JSON-LD selain pass-through).
2. Buat helper `src/data/seo.ts` (baru, kecil): `getPageSeo(slug, fallback)` — baca `getEntry('pages', slug)`, merge `seo.*` dengan fallback hardcoded, return `{title, description, ogTitle, ogDescription, ogImage, canonicalUrl, noindex}`.
3. Wiring pages (7 file): `index.astro`, `asuransi-mobil.astro`, `asuransi-properti.astro`, `asuransi-travel.astro`, `asuransi-bisnis.astro`, `bengkel-rekanan-asuransi-mobil.astro`, `blog/index.astro` (via `BlogIndex.astro` teruskan props) — ganti `title/description` literal dengan hasil helper, teruskan `og*`/`canonicalUrl`/`noindex` ke `BaseLayout`. Fallback = nilai literal saat ini (copy-paste, jangan ubah copy).
4. Wiring blog detail `src/pages/blog/[slug].astro`: `title = seo.ogTitle ?? metaTitle ?? title`, `description = seo.ogDescription ?? metaDescription ?? excerpt`, `ogImage = ogImage ?? cover ?? /avatar-aditya.jpg`, teruskan `canonicalUrl`, `noindex` ke `BaseLayout`. `datePublished/modified` tetap dari `date/dateModified`.

## Task 4 — Sitemap
1. Jangan ubah `site` (sudah `https://asuransiserpong.com`) dan jangan hapus `src/pages/sitemap.xml.ts` (alias GSC ke `sitemap-0.xml`).
2. `astro.config.mjs` `sitemap.filter`: tambah pengecualian `noindex` — baca `blogLastmod`-style map untuk `noindex:true` (pages + blog) dan filter URL-nya. Minimal: filter blog `noindex:true`; pages `noindex:true` difilter via daftar slug statis. Pertahankan filter `/archive/` & `/lp/` existing.
3. Verifikasi `lastmod` blog tetap ikut `dateModified ?? date` (tidak berubah).

## Guardrails
- Hanya sentuh: `.pages.yml`, `src/content.config.ts`, `src/content/pages/*.json` (baru), `src/data/seo.ts` (baru), `src/layouts/BaseLayout.astro`, 7 page `.astro` + `blog/[slug].astro`, `astro.config.mjs` (filter saja).
- Jangan ubah layout/styling, `Schema.astro` logic, scheduling (`isPublished`), `BlogArt`/`BlogCard` cover fallback.
- Semua field SEO baru optional + fallback → build hijau walau JSON kosong.

## Validation
1. `npm run build` — nol error.
2. `dist/` cek: `index.html` berisi `<title>`, `meta[name=description]`, `og:*`, `twitter:*`, `link[rel=canonical]` dari `home.json`; satu halaman blog berisi override `ogTitle` saat diisi.
3. Ubah `home.json` `metaTitle` via Pages CMS (lokal `npx @pages-cms/cli` atau edit file), rebuild, pastikan title berubah tanpa edit `.astro`.
4. Cek `dist/sitemap-0.xml` memuat `/`, `/blog/`, artikel published; tidak memuat `draft:true`, future `date`, `/lp/`, `/archive/`, dan entry `noindex:true`.
5. `npx astro check` bersih (opsional tapi disarankan).
