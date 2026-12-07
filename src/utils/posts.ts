import { getCollection } from "astro:content";
import type { CollectionEntry } from "astro:content";

import { SITE_LANG } from "../data/config";
import { isPostVisible } from "./post-status";

export type PostEntry = CollectionEntry<"posts">;

/**
 * 已发布文章：`status === "published"` 且发布时间不晚于当前时间，按发布时间倒序。
 *
 * 列表页 / 分页页 / 标签页 / sitemap / RSS 都走这个函数，可见性判断本身在
 * utils/post-status 的 isPostVisible 里（纯函数）。此前每个页面各写一份
 * 过滤条件，导致 sitemap 和真实页面长期不一致。
 *
 * 分页怎么切见 utils/pagination：置顶文章不进分页，这条规则只在那里实现。
 */
export async function getPublishedPosts(): Promise<PostEntry[]> {
  const now = new Date();
  return (await getCollection("posts"))
    .filter((post) => isPostVisible(post, now))
    .sort(
      (first, second) =>
        second.data.publishedAt.getTime() - first.data.publishedAt.getTime(),
    );
}

type Dated = { data: { publishedAt: Date; updatedAt?: Date } };

/**
 * 最后修改时间：有 updatedAt 用它，否则用发布时间。
 * Article.dateModified 与 sitemap 的 lastmod 都走这里。
 */
export function lastModified(post: Dated): Date {
  return post.data.updatedAt ?? post.data.publishedAt;
}

type LangTagged = { data: { lang: string } };

/**
 * 一组文章的主语言：出现次数最多的 lang。
 * 次数相同优先 SITE_LANG（站点语言打破平局），仍相同再按语言码排序。
 * 没有文章时回落到 SITE_LANG，调用方不用再写一份默认值。
 */
export function primaryLang(posts: readonly LangTagged[]): string {
  if (posts.length === 0) return SITE_LANG;

  const counts = new Map<string, number>();
  for (const post of posts) {
    counts.set(post.data.lang, (counts.get(post.data.lang) ?? 0) + 1);
  }

  const [winner] = [...counts.entries()].sort((first, second) => {
    const byCount = second[1] - first[1];
    if (byCount !== 0) return byCount;
    if (first[0] === SITE_LANG) return -1;
    if (second[0] === SITE_LANG) return 1;
    return first[0].localeCompare(second[0]);
  });
  return winner[0];
}

type Tagged = { data: { tags?: readonly string[] } };

/** 全部标签（content schema 已统一小写去重，这里只做跨文章合并）。 */
export function collectTags(posts: readonly Tagged[]): string[] {
  return [...new Set(posts.flatMap((post) => post.data.tags ?? []))].sort();
}

/** 带有 tag 的文章，沿输入顺序。没有 tags 的文章不算。 */
export function postsByTag<T extends Tagged>(
  posts: readonly T[],
  tag: string,
): T[] {
  return posts.filter((post) => (post.data.tags ?? []).includes(tag));
}

/**
 * 与 current 共享至少一个标签的文章，沿输入顺序最多 limit 篇，排除自己。
 * 调用方传入的列表已按发布时间倒序，这里不按共享标签数重排。
 */
export function getRelatedPosts<T extends Tagged & { id: string }>(
  posts: readonly T[],
  current: T,
  limit = 3,
): T[] {
  const own = current.data.tags ?? [];
  if (own.length === 0) return [];
  return posts
    .filter((post) => {
      if (post.id === current.id) return false;
      return (post.data.tags ?? []).some((tag) => own.includes(tag));
    })
    .slice(0, limit);
}

/** 每个标签出现的次数。数量降序，数量相同再按名称排序。 */
export function collectTagCounts(
  posts: readonly Tagged[],
): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.data.tags ?? []) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return Array.from(counts, ([name, count]) => ({ name, count })).sort(
    (first, second) =>
      second.count - first.count || first.name.localeCompare(second.name),
  );
}
