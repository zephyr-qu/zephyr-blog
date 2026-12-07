/**
 * 站内路径统一出口。
 *
 * 站点是静态生成：索引页、文章页、分页页、标签页都落成带尾斜杠的
 * `index.html`，sitemap 与 canonical 也是这个形式。内链统一走这里，避免出现
 * 「链接不带斜杠、规范化 URL 带斜杠」的两种地址。
 */

/** 文章列表索引。pagePath(1) 也是这里，站内不存在 /posts/page/1/。 */
export function postsIndexPath(): string {
  return "/posts/";
}

/** 标签索引。单个标签页走 tagPath。 */
export function tagsIndexPath(): string {
  return "/tags/";
}

/** 分页目录。pagePath 与 isPostsPagePath 共用，避免前缀再写一份。 */
const POSTS_PAGE_PREFIX = `${postsIndexPath()}page/`;

export function postPath(id: string): string {
  return `${postsIndexPath()}${id}/`;
}

/** 标签页地址：编码后再拼，标签里出现空格/中文/斜杠也不会拼出坏 URL。 */
export function tagPath(tag: string): string {
  return `${tagsIndexPath()}${encodeURIComponent(tag)}/`;
}

/**
 * 文章列表的第 page 页。
 * 第 1 页（以及任何小于 2 的值）就是文章索引，站内不存在 /posts/page/1/。
 */
export function pagePath(page: number): string {
  return page > 1 ? `${POSTS_PAGE_PREFIX}${page}/` : postsIndexPath();
}

/** 去掉一个尾斜杠。根路径保持 "/"，空串也回到 "/"。 */
function withoutTrailingSlash(pathname: string): string {
  const trimmed = pathname.replace(/\/$/, "");
  return trimmed === "" ? "/" : trimmed;
}

function isPostsPagePath(pathname: string): boolean {
  return pathname.startsWith(POSTS_PAGE_PREFIX);
}

/**
 * 顶栏该高亮哪一项。pathname 带不带尾斜杠都可以。
 * Posts 只含索引和分页页，一篇文章的地址不高亮它。
 * Tags 含索引和每一个标签页。
 */
export function navSection(
  pathname: string,
): "home" | "posts" | "tags" | "other" {
  const path = withoutTrailingSlash(pathname);
  if (path === "/") return "home";
  if (
    path === withoutTrailingSlash(postsIndexPath()) ||
    isPostsPagePath(path)
  ) {
    return "posts";
  }
  if (
    path === withoutTrailingSlash(tagsIndexPath()) ||
    path.startsWith(tagsIndexPath())
  ) {
    return "tags";
  }
  return "other";
}
