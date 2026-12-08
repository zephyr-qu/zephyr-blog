import { SITE_DESCRIPTION, SITE_LANG, SITE_TITLE } from "../data/config";
import type { PageInfo } from "./pagination";
import {
  pagePath,
  postPath,
  postsIndexPath,
  tagPath,
  tagsIndexPath,
} from "./paths";
import type { PostEntry } from "./posts";
import {
  articleSchema,
  breadcrumbSchema,
  collectionPageSchema,
  websiteSchema,
} from "./seo";

/**
 * 页面的 SEO 决策：给定「这是什么页面」，推出标题、描述、og:type 与结构化数据。
 *
 * 这里是「哪类页面配哪些标签」的唯一实现。此前这套知识摊在 5 个页面的
 * `<Layout>` 属性里：每个页面自己拼 title、自己写 og.type、自己挑 schema.org
 * 实体，于是单个标签页漏掉了 CollectionPage —— tags 索引页有、每个标签页没有，
 * 而类型上完全合法，没有任何东西会报错。
 *
 * 调用方现在只声明自己是什么页面，不再接触 og / publishedTime / jsonLd。
 */

const HOME = { name: "Home", path: "/" };

export type PageMeta =
  | { kind: "home" }
  | { kind: "notFound" }
  /**
   * 文章列表。第 1 页就是 `/posts/` 本身（见 paths.pagePath），
   * 所以列表首页与 `/posts/page/N/` 是同一个种类，由 currentPage 区分。
   */
  | { kind: "posts"; page: PageInfo; totalPosts: number; lang: string }
  | { kind: "tags"; count: number; lang: string }
  | { kind: "tag"; tag: string; count: number; lang: string }
  /** 文章正文：标题、语言、发布时间都从文章本身取，调用方不用挑也不用格式化。 */
  | { kind: "article"; post: PostEntry };

/** SEO 模块的最终产物：每个字段都已确定，不存在回落链。 */
export type ResolvedMeta = {
  title: string;
  description: string;
  /** `<html lang>` 与 JSON-LD 的 inLanguage。 */
  lang: string;
  ogType: "website" | "article";
  /** ISO 8601。只有 article 有。 */
  publishedTime?: string;
  noindex: boolean;
  jsonLd: Record<string, unknown>[];
};

export function resolvePageMeta(meta: PageMeta): ResolvedMeta {
  switch (meta.kind) {
    case "home":
      return {
        title: SITE_TITLE,
        description: SITE_DESCRIPTION,
        lang: SITE_LANG,
        ogType: "website",
        noindex: false,
        jsonLd: [websiteSchema()],
      };

    case "notFound":
      return {
        title: "Page Not Found",
        description: SITE_DESCRIPTION,
        lang: SITE_LANG,
        ogType: "website",
        noindex: true,
        jsonLd: [],
      };

    case "posts": {
      const { currentPage, totalPages } = meta.page;
      const isIndex = currentPage === 1;
      const name = isIndex ? "Posts" : `Posts - Page ${currentPage}`;
      const description = isIndex
        ? `All ${meta.totalPosts} posts on ${SITE_TITLE} — notes on code, craft and shipping.`
        : `Page ${currentPage} of ${totalPages} — all posts on ${SITE_TITLE}.`;
      const path = pagePath(currentPage);

      return {
        title: name,
        description,
        lang: meta.lang,
        ogType: "website",
        noindex: false,
        jsonLd: [
          collectionPageSchema({ name, description, path, lang: meta.lang }),
          breadcrumbSchema(
            isIndex
              ? [HOME, { name: "Posts", path: postsIndexPath() }]
              : [
                  HOME,
                  { name: "Posts", path: postsIndexPath() },
                  { name: `Page ${currentPage}`, path },
                ],
          ),
        ],
      };
    }

    case "tags": {
      const description = `Browse all ${meta.count} tags on ${SITE_TITLE}.`;

      return {
        title: "Tags",
        description,
        lang: meta.lang,
        ogType: "website",
        noindex: false,
        jsonLd: [
          collectionPageSchema({
            name: "Tags",
            description,
            path: tagsIndexPath(),
            lang: meta.lang,
          }),
          breadcrumbSchema([HOME, { name: "Tags", path: tagsIndexPath() }]),
        ],
      };
    }

    case "tag": {
      const name = `Posts tagged "${meta.tag}"`;
      const description = `${meta.count} ${
        meta.count === 1 ? "post" : "posts"
      } tagged "${meta.tag}" on ${SITE_TITLE}.`;
      const path = tagPath(meta.tag);

      return {
        title: name,
        description,
        lang: meta.lang,
        ogType: "website",
        noindex: false,
        jsonLd: [
          collectionPageSchema({ name, description, path, lang: meta.lang }),
          breadcrumbSchema([
            HOME,
            { name: "Tags", path: tagsIndexPath() },
            { name: meta.tag, path },
          ]),
        ],
      };
    }

    case "article": {
      const { post } = meta;

      return {
        title: post.data.title,
        description: post.data.description,
        lang: post.data.lang,
        ogType: "article",
        publishedTime: post.data.publishedAt.toISOString(),
        noindex: false,
        jsonLd: [
          articleSchema(post),
          breadcrumbSchema([
            HOME,
            { name: "Posts", path: postsIndexPath() },
            { name: post.data.title, path: postPath(post.id) },
          ]),
        ],
      };
    }

    /**
     * 新增页面种类而忘了在这里实现时，构建期报错而不是静默产出一个没有标签的页面。
     */
    default: {
      const unhandled: never = meta;
      throw new Error(`未处理的页面种类：${JSON.stringify(unhandled)}`);
    }
  }
}
