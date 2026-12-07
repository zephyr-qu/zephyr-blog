import { SITE_URL } from "@/data/config";
import { getPublishedPosts, collectTags, lastModified } from "@/utils/posts";
import { extraPostPageNumbers } from "@/utils/pagination";
import {
  pagePath,
  postPath,
  postsIndexPath,
  tagPath,
  tagsIndexPath,
} from "@/utils/paths";

/** loc 里可能出现 `&`（标签名），必须转义，否则整份 XML 不合法。 */
function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * sitemap：首页、文章列表、每篇文章、分页页、标签索引与每个标签页。
 *
 * 分页数量来自 utils/pagination，文章与标签来自 utils/posts，和真实页面同源
 * —— 此前这里的条件各写一份，导致 /tags/* 和 /posts/page/N/ 明明是可索引页面
 * 却不在 sitemap 里。
 * 路径也统一走 utils/paths，保证和页面内链、canonical 完全一致。
 */
export async function GET() {
  const posts = await getPublishedPosts();
  const latestDate =
    posts.length > 0
      ? posts
          .map((post) => lastModified(post).getTime())
          .reduce((a, b) => Math.max(a, b))
      : Date.now();
  const latest = new Date(latestDate).toISOString();
  const tags = collectTags(posts);

  const entries: { loc: string; lastmod: string }[] = [
    { loc: `${SITE_URL}/`, lastmod: latest },
    { loc: `${SITE_URL}${postsIndexPath()}`, lastmod: latest },
    ...posts.map((post) => ({
      loc: `${SITE_URL}${postPath(post.id)}`,
      lastmod: lastModified(post).toISOString(),
    })),
    ...extraPostPageNumbers(posts).map((page) => ({
      loc: `${SITE_URL}${pagePath(page)}`,
      lastmod: latest,
    })),
    { loc: `${SITE_URL}${tagsIndexPath()}`, lastmod: latest },
    ...tags.map((tag) => ({
      loc: `${SITE_URL}${tagPath(tag)}`,
      lastmod: latest,
    })),
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (entry) =>
      `  <url><loc>${escapeXml(entry.loc)}</loc><lastmod>${entry.lastmod}</lastmod></url>`,
  )
  .join("\n")}
</urlset>`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml",
    },
  });
}
