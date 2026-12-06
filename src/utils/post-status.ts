/**
 * 发布状态。
 *
 * 早先这里是两个布尔（isPublish + isDraft）表达一个状态，schema 挡不住
 * `isPublish: true, isDraft: true` 这种自相矛盾的组合，`new-post` 生成草稿时
 * 还得同时写两个字段。现在只有一份状态 + 发布时间：
 *
 * - draft：不构建，站上永远看不到
 * - published：构建，但 publishedAt 晚于构建时间时按定时发布处理（自动不上线）
 *
 * 定时发布不单独占一个状态：那是时间维度的事，再开一个枚举值等于把同一件事
 * 记在两个地方。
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
