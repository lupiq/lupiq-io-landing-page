import {glob} from 'astro/loaders';
import {z} from 'astro/zod';
import {defineCollection} from 'astro:content';

const work = defineCollection({
  loader: glob({pattern: '**/*.md', base: './src/content/work'}),
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    url: z.url(),
    cta: z.string().default('Visit'),
    secondary: z.object({label: z.string(), url: z.url()}).optional(),
    order: z.number().default(0),
  }),
});

const blog = defineCollection({
  loader: glob({pattern: '*.md', base: './src/content/blog'}),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    author: z.string().default('lupiq'),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});
const legal = defineCollection({
  loader: glob({pattern: '**/*.md', base: './src/content/legal'}),
  schema: z.object({
    title: z.string(),
    description: z.string(),
  }),
});

export const collections = {work, blog, legal};
