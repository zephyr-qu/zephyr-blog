/**
 * 站内路径统一出口。
 *
 * 站点是静态生成：每篇文章落在 `/posts/<id>/index.html`，sitemap 与 canonical
 * 也都是带尾斜杠的形式。内链统一走这两个函数，避免出现「链接不带斜杠、规范化
 * URL 带斜杠」的两种地址，既多一次补斜杠重定向，也让同一内容有两个可索引 URL。
 */
export function postPath(id: string): string {
  return `/posts/${id}/`;
}

/** 标签页地址：编码后再拼，标签里出现空格/中文/斜杠也不会拼出坏 URL。 */
export function tagPath(tag: string): string {
  return `/tags/${encodeURIComponent(tag)}/`;
}
