import type { CollectionEntry } from "astro:content";

import {
  SITE_AUTHOR,
  SITE_AUTHOR_URL,
  SITE_DESCRIPTION,
  SITE_LANG,
  SITE_OG_IMAGE,
  SITE_TITLE,
  SITE_URL,
} from "../data/config";
import presentation from "../data/presentation";
import { postPath } from "./paths";
import { lastModified } from "./posts";

/**
 * schema.org 结构化数据（JSON-LD）的构造器。
 *
 * 页面只负责挑用哪几个实体，拼 <script> 由 SEOTags 统一做，避免每个页面各写一段、
 * 也避免 JSON.stringify 里的 `<` 逃逸被漏掉。
 */

/** 作者节点：url 指作者主页，sameAs 列出其余公开账号，便于搜索引擎把同一个人归并。 */
const authorNode = {
  "@type": "Person",
  name: SITE_AUTHOR,
  url: SITE_AUTHOR_URL,
  sameAs: presentation.socials
    .map((social) => social.link)
    .filter((link) => link !== SITE_AUTHOR_URL),
};

/** 站内绝对地址：JSON-LD 与 Open Graph 都不接受相对路径。 */
const absolute = (path: string) => new URL(path, SITE_URL).href;

/** 首页：站点实体，给搜索结果一个稳定的站名与站点描述。 */
export function websiteSchema() {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: SITE_TITLE,
    description: SITE_DESCRIPTION,
    inLanguage: SITE_LANG,
  };
}

/** 文章页：Article。dateModified 走 posts.lastModified。 */
export function articleSchema(post: CollectionEntry<"posts">) {
  const url = absolute(postPath(post.id));
  return {
    "@type": "Article",
    headline: post.data.title,
    description: post.data.description,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    datePublished: post.data.publishedAt.toISOString(),
    dateModified: lastModified(post).toISOString(),
    inLanguage: post.data.lang,
    image: absolute(SITE_OG_IMAGE),
    author: authorNode,
    publisher: authorNode,
  };
}

/** 面包屑：items 按从首页到当前页的顺序传，path 用站内绝对路径。 */
export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  };
}

/** 列表页（文章列表、分页、标签索引）：CollectionPage，让引擎知道这是一组内容的入口。 */
export function collectionPageSchema(opts: {
  name: string;
  description: string;
  path: string;
  /** 这一组内容的主语言，由调用方用 primaryLang 算好后传入。 */
  lang: string;
}) {
  const url = absolute(opts.path);
  return {
    "@type": "CollectionPage",
    name: opts.name,
    description: opts.description,
    url,
    isPartOf: { "@type": "WebSite", name: SITE_TITLE, url: `${SITE_URL}/` },
    inLanguage: opts.lang,
  };
}
