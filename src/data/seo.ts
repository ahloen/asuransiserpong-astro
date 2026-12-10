import { getEntry } from "astro:content";

export interface PageSeoFallback {
  title: string;
  description: string;
  ogImage?: string;
}

export interface ResolvedPageSeo {
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage: string;
  canonicalUrl?: string;
  noindex: boolean;
}

const clean = (v?: string) => {
  const t = v?.trim();
  return t ? t : undefined;
};

/** Baca override SEO halaman dari src/content/pages/<slug>.json, fallback ke hardcoded. */
export async function getPageSeo(
  slug: string,
  fallback: PageSeoFallback,
  defaultOgImage = "/avatar-aditya.jpg",
): Promise<ResolvedPageSeo> {
  try {
    const entry = await getEntry("pages", slug);
    const seo = entry?.data?.seo;
    if (!seo) {
      return {
        title: fallback.title,
        description: fallback.description,
        ogImage: fallback.ogImage ?? defaultOgImage,
        noindex: false,
      };
    }
    return {
      title: clean(seo.metaTitle) ?? fallback.title,
      description: clean(seo.metaDescription) ?? fallback.description,
      ogTitle: clean(seo.ogTitle),
      ogDescription: clean(seo.ogDescription),
      ogImage: clean(seo.ogImage) ?? fallback.ogImage ?? defaultOgImage,
      canonicalUrl: clean(seo.canonicalUrl),
      noindex: seo.noindex === true,
    };
  } catch {
    return {
      title: fallback.title,
      description: fallback.description,
      ogImage: fallback.ogImage ?? defaultOgImage,
      noindex: false,
    };
  }
}
