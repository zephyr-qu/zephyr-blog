/**
 * 列表分页。置顶文章不参与分页切片：它们固定出现在 `/posts/` 顶部，
 * 剩下的文章按发布时间顺序每页 `POSTS_PER_PAGE` 篇。
 *
 * 这里是这条规则唯一的实现。此前 `/posts/`、`/posts/page/N/`、`sitemap` 各自
 * 重算一遍「哪些文章进分页」，改一处就得记得改另外两处，且没有任何东西会在
 * 漏改时报错。
 */

/** 每页文章数。只有本模块切片时用得到，调用方只关心 getPostPage 的结果。 */
const POSTS_PER_PAGE = 3;

/** 分页只关心「是否置顶」，用最小结构接住 CollectionEntry<"posts">。 */
type Pageable = { data: { isFeatured: boolean } };

/**
 * 分页位置。列表页与 SEO 只需要这两个数，所以接口只声明它们 ——
 * 调用方把 getPostPage 的结果整个传下去即可（结构性满足），不必拆包再打包。
 */
export type PageInfo = { currentPage: number; totalPages: number };

/** getPostPage 的结果：分页位置 + 该页要渲染的两组文章。 */
export type PostPage<T extends Pageable = Pageable> = PageInfo & {
  featured: T[];
  posts: T[];
};

/** 非置顶文章能排成几页。0 篇时为 0。第 1 页是否要渲染由 getPostPage 决定。 */
function countPostPages(posts: readonly Pageable[]): number {
  const regularCount = posts.filter((post) => !post.data.isFeatured).length;
  return Math.ceil(regularCount / POSTS_PER_PAGE);
}

/**
 * `/posts/page/N/` 的页码，从 2 开始。
 * 第 1 页就是 `/posts/`，一篇都没有或刚好一页时这里是空数组。
 * sitemap 和分页路由都只消费这个结果。
 */
export function extraPostPageNumbers(posts: readonly Pageable[]): number[] {
  const extra = Math.max(0, countPostPages(posts) - 1);
  return Array.from({ length: extra }, (_, index) => index + 2);
}

/**
 * 取第 `currentPage` 页：置顶只在第一页返回，正文是该页的非置顶文章。
 *
 * `currentPage` 非有限或小于 1 时按第一页处理：路由参数缺失会传进 NaN，
 * 放任它切片会静默产出空页面。
 */
export function getPostPage<T extends Pageable>(
  posts: readonly T[],
  currentPage: number,
): PostPage<T> {
  const page =
    Number.isFinite(currentPage) && currentPage >= 1 ? currentPage : 1;
  const regular = posts.filter((post) => !post.data.isFeatured);
  const start = (page - 1) * POSTS_PER_PAGE;

  return {
    currentPage: page,
    /* 第一页永远存在，即使一篇都没有：空站也要渲染 "No posts yet" */
    totalPages: Math.max(1, countPostPages(posts)),
    featured: page === 1 ? posts.filter((post) => post.data.isFeatured) : [],
    posts: regular.slice(start, start + POSTS_PER_PAGE),
  };
}
