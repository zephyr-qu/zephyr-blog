import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

import { SITE_LANG } from "./data/config";
import { POST_STATUSES } from "./utils/post-status";

const posts = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/posts" }),
  schema: z.object({
    /**
     * 自定义路由 id。glob loader 用它覆盖文件名推导的 id（如
     * 01-untitled.md + slug: "untitled" 落在 /posts/untitled/）。
     * 必须显式声明：schema 里不写这一项时 zod 会静默剥掉，而路由仍然依赖它。
     */
    slug: z.string().optional(),
    title: z.string(),
    publishedAt: z.date(),
    /** 最后更新时间。不填则 lastModified 回落 publishedAt。 */
    updatedAt: z.date().optional(),
    description: z.string(),
    tags: z
      .array(z.string())
      .default([])
      .transform((tags) => [
        ...new Set(
          tags
            .map((tag) => tag.trim().toLowerCase())
            .filter((tag) => tag.length > 0),
        ),
      ]),
    /**
     * 发布状态：draft 不构建，published 才会出现。
     * 必填而不是默认 draft：漏写应该是构建报错，而不是悄悄不上线。
     */
    status: z.enum(POST_STATUSES),
    /** 文章语言。不填则用 SITE_LANG，避免默认值再写一份。 */
    lang: z.string().default(SITE_LANG),
    isFeatured: z.boolean().default(false),
  }),
});

export const collections = { posts };
