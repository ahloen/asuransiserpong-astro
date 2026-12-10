import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { BLOG_CATEGORIES } from './data/blog';

const pageSeoSchema = z.object({
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  ogTitle: z.string().optional(),
  ogDescription: z.string().optional(),
  ogImage: z.string().optional(),
  canonicalUrl: z.string().optional(),
  noindex: z.boolean().optional().default(false),
});

const pages = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/pages' }),
  schema: z.object({
    pageTitle: z.string(),
    seo: pageSeoSchema.optional().default({ noindex: false }),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    excerpt: z.string(),
    tldr: z.string(),
    metaTitle: z.string().optional(),
    metaDescription: z.string().optional(),
    ogTitle: z.string().optional(),
    ogDescription: z.string().optional(),
    ogImage: z.string().optional(),
    canonicalUrl: z.string().optional(),
    noindex: z.boolean().optional().default(false),
    category: z.enum(BLOG_CATEGORIES),
    topic: z.string().optional(),
    date: z.string(),
    dateModified: z.string().optional(),
    readTime: z.string(),
    bullets: z.array(z.string()).optional(),
    order: z.number().optional(),
    featured: z.boolean().optional(),
    draft: z.boolean().optional(),
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    imagePosition: z.string().optional(),
  }),
});

export const collections = { blog, pages };
