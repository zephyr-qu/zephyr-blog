import { describe, expect, it, vi } from "vitest";

vi.mock("astro:content", () => ({
  getCollection: vi.fn(),
}));

import { SITE_DESCRIPTION, SITE_LANG, SITE_TITLE } from "../data/config";
import { resolvePageMeta } from "./pageMeta";
import type { PostEntry } from "./posts";

function fakePost(): PostEntry {
  return {
    id: "hello",
    data: {
      title: "Hello",
      description: "A short post",
      publishedAt: new Date("2024-01-02T03:04:05.000Z"),
      lang: "zh-CN",
      tags: [],
      isFeatured: false,
      status: "published",
    },
  } as unknown as PostEntry;
}

function entryTypes(jsonLd: Record<string, unknown>[]): string[] {
  return jsonLd.map((entry) => String(entry["@type"]));
}

describe("resolvePageMeta", () => {
  it("首页与 404 的字段一次给全，调用方不参与回落", () => {
    const home = resolvePageMeta({ kind: "home" });
    expect(home).toMatchObject({
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      lang: SITE_LANG,
      ogType: "website",
      noindex: false,
    });
    expect(entryTypes(home.jsonLd)).toEqual(["WebSite"]);

    const missing = resolvePageMeta({ kind: "notFound" });
    expect(missing.noindex).toBe(true);
    expect(missing.jsonLd).toEqual([]);
  });

  it("列表第 1 页就是 /posts/，第 2 页标题与面包屑都带页码", () => {
    const index = resolvePageMeta({
      kind: "posts",
      page: { currentPage: 1, totalPages: 2 },
      totalPosts: 4,
      lang: "en",
    });
    expect(index.title).toBe("Posts");
    expect(index.description).toBe(
      `All 4 posts on ${SITE_TITLE} — notes on code, craft and shipping.`,
    );
    expect(index.jsonLd[0]).toMatchObject({
      "@type": "CollectionPage",
      url: "https://www.zephyrqu.top/posts/",
    });

    const second = resolvePageMeta({
      kind: "posts",
      page: { currentPage: 2, totalPages: 2 },
      totalPosts: 4,
      lang: "en",
    });
    expect(second.title).toBe("Posts - Page 2");
    expect(second.description).toBe(
      `Page 2 of 2 — all posts on ${SITE_TITLE}.`,
    );
    expect(second.jsonLd[0]).toMatchObject({
      url: "https://www.zephyrqu.top/posts/page/2/",
    });
  });

  it("标签索引与单个标签页都是 CollectionPage", () => {
    const index = resolvePageMeta({ kind: "tags", count: 3, lang: "en" });
    expect(entryTypes(index.jsonLd)).toEqual([
      "CollectionPage",
      "BreadcrumbList",
    ]);

    // 回归：此前单个标签页只有 BreadcrumbList，而 /tags/ 有 CollectionPage。
    const tag = resolvePageMeta({
      kind: "tag",
      tag: "astro",
      count: 1,
      lang: "en",
    });
    expect(entryTypes(tag.jsonLd)).toEqual([
      "CollectionPage",
      "BreadcrumbList",
    ]);
    expect(tag.title).toBe('Posts tagged "astro"');
    expect(tag.description).toBe(`1 post tagged "astro" on ${SITE_TITLE}.`);
    expect(tag.jsonLd[0]).toMatchObject({
      url: "https://www.zephyrqu.top/tags/astro/",
    });
  });

  it("文章页从文章本身取语言、标题与 ISO 发布时间", () => {
    const article = resolvePageMeta({ kind: "article", post: fakePost() });
    expect(article.title).toBe("Hello");
    expect(article.description).toBe("A short post");
    expect(article.lang).toBe("zh-CN");
    expect(article.ogType).toBe("article");
    expect(article.publishedTime).toBe("2024-01-02T03:04:05.000Z");
    expect(entryTypes(article.jsonLd)).toEqual(["Article", "BreadcrumbList"]);
  });
});
