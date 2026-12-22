import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    summary: z.string(),
    tags: z.array(z.string()).default([]),
    /** Lower numbers come first. */
    order: z.number(),
    /** Featured projects also appear on the home page. */
    featured: z.boolean().default(false),
    /** A picture beside the Markdown file, such as ./my-project.png. */
    image: image().optional(),
    /** Drawn in place of a missing picture. */
    shape: z.enum(['orb', 'fold', 'arch']).default('orb'),
    repo: z.url().optional(),
    demo: z.url().optional(),
  }),
});

export const collections = { projects };
