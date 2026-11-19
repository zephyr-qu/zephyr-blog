import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/posts" }),
  schema: z.object({
    title: z.string(),
    publishedAt: z.date(),
    /** 最后更新时间。不填则 sitemap 用 publishedAt。 */
    updatedAt: z.date().optional(),
    description: z.string(),
    tags: z
      .array(z.string())
      .default([])
      .transform((tags) => [
        ...new Set(
          tags
            .map((tag) => tag.trim().toLowerCase())
            .filter((tag) => tag.length > 0)
        ),
      ]),
    isPublish: z.boolean(),
    isDraft: z.boolean().default(false),
    lang: z.string().default("en"),
    isFeatured: z.boolean().default(false),
  }),
});

export const collections = { posts };