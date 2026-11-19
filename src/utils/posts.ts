import { getCollection } from "astro:content";
import type { CollectionEntry } from "astro:content";

/**
 * 列表页每页文章数（列表首页与 /posts/page/N/ 共用）。
 * sitemap 也依赖它推导分页 URL 数量，改这里一处即可。
 */
export const POSTS_PER_PAGE = 3;

export type PostEntry = CollectionEntry<"posts">;

/**
 * 已发布文章：非草稿、isPublish、发布时间不晚于当前时间，按发布时间倒序。
 * 列表页 / 分页页 / sitemap 统一走这个函数，避免各处各写一份过滤条件
 * 导致 sitemap 与真实页面不一致（历史上就漏过标签页和分页页）。
 */
export async function getPublishedPosts(): Promise<PostEntry[]> {
  const now = new Date();
  return (await getCollection("posts"))
    .filter(
      (post) =>
        post.data.isPublish &&
        !post.data.isDraft &&
        post.data.publishedAt <= now
    )
    .sort(
      (first, second) =>
        second.data.publishedAt.getTime() - first.data.publishedAt.getTime()
    );
}

/** 分页页总数（不含 /posts/ 本身）。0 篇时为 0。 */
export function countPostPages(posts: PostEntry[]): number {
  const regularCount = posts.filter((post) => !post.data.isFeatured).length;
  return Math.ceil(regularCount / POSTS_PER_PAGE);
}

/** 全部标签（content schema 已统一小写去重，这里只做跨文章合并）。 */
export function collectTags(posts: PostEntry[]): string[] {
  return [
    ...new Set(posts.flatMap((post) => post.data.tags ?? [])),
  ].sort();
}
