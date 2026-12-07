import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(150, 'Description 必须控制在 150 字以内'),
    keywords: z.array(z.string()).min(3).max(8),
    category: z.enum(['review', 'jiaocheng', 'guide']),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    faq: z
      .array(
        z.object({
          question: z.string(),
          answer: z.string(),
          link: z.string().optional(),
          linkText: z.string().optional(),
        })
      )
      .optional(),
  }),
});

export const collections = { posts };
