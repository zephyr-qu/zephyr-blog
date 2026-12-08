/**
 * 发布状态。
 *
 * - draft：不构建，站上永远看不到
 * - published：构建，但 publishedAt 晚于构建时间时按定时发布处理（自动不上线）
 *
 * 一条状态 + 一个时间就够了：定时发布是时间维度的事，再开一个枚举值等于把
 * 同一件事记在两个地方。isPostVisible 是这条规则的唯一实现。
 */

export const POST_STATUSES = ["draft", "published"] as const;

export type PostStatus = (typeof POST_STATUSES)[number];

/**
 * 一篇文章此刻是否该出现在站点上。
 *
 * 列表页、分页页、标签页、sitemap、RSS、详情页的 getStaticPaths 都依赖这条规则。
 * 抽成纯函数是为了能直接测：历史上这套条件被复制成三份，改了一处漏两处，
 * 结果 sitemap 里的页面和真实页面不一致。
 */
export function isPostVisible(
  post: { data: { status: PostStatus; publishedAt: Date } },
  now: Date = new Date(),
): boolean {
  return post.data.status === "published" && post.data.publishedAt <= now;
}
