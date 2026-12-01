import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One Markdown file per case study in src/content/work/.
// Files whose name starts with "_" (like _template.md) are ignored.
const work = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/work' }),
  schema: z.object({
    title: z.string(),
    // One or two sentences shown on the home page card.
    summary: z.string(),
    // Optional short version for search results and link previews (at most 155 characters).
    description: z.string().max(155).optional(),
    // e.g. "Mar 2026 – Oct 2026"
    period: z.string(),
    // e.g. "Designed and built"
    role: z.string(),
    // e.g. "In production", "Shipped", "In progress"
    status: z.string(),
    // Position on the home page: 1 comes first (and gets the wide card).
    order: z.number(),
    // Short labels for the left-to-right data-flow strip.
    flow: z.array(z.string()).default([]),
    // Verified outcomes, shown in the highlight box.
    impact: z.array(z.string()).default([]),
    tech: z.array(z.string()).default([]),
    // Set to true to hide a case study without deleting it.
    draft: z.boolean().default(false),
  }),
});

export const collections = { work };
