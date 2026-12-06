import { getCollection } from "astro:content";
import type { CollectionEntry } from "astro:content";

import { isPostVisible } from "./post-status";

export type PostEntry = CollectionEntry<"posts">;

/**
 * 已发布文章：`status === "published"` 且发布时间不晚于当前时间，按发布时间倒序。
 *
 * 列表页 / 分页页 / 标签页 / sitemap / RSS 都走这个函数，可见性判断本身在
 * utils/post-status 的 isPostVisible 里（纯函数，有单测）。此前每个页面各写一份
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

/** 全部标签（content schema 已统一小写去重，这里只做跨文章合并）。 */
export function collectTags(posts: PostEntry[]): string[] {
  return [...new Set(posts.flatMap((post) => post.data.tags ?? []))].sort();
}
