import { SITE_URL } from "@/data/config";
import { getPublishedPosts, collectTags } from "@/utils/posts";
import { countPostPages } from "@/utils/pagination";
import { postPath, tagPath } from "@/utils/paths";

type Entry = Awaited<ReturnType<typeof getPublishedPosts>>[number];

/** 有 updatedAt 用 updatedAt，否则用发布时间。 */
function lastMod(post: Entry): string {
  return (post.data.updatedAt ?? post.data.publishedAt).toISOString();
}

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
          .map((post) =>
            (post.data.updatedAt ?? post.data.publishedAt).getTime(),
          )
          .reduce((a, b) => Math.max(a, b))
      : Date.now();
  const latest = new Date(latestDate).toISOString();
  const totalPages = countPostPages(posts);
  const tags = collectTags(posts);

  const entries: { loc: string; lastmod: string }[] = [
    { loc: `${SITE_URL}/`, lastmod: latest },
    { loc: `${SITE_URL}/posts/`, lastmod: latest },
    ...posts.map((post) => ({
      loc: `${SITE_URL}${postPath(post.id)}`,
      lastmod: lastMod(post),
    })),
    ...Array.from({ length: Math.max(0, totalPages - 1) }, (_, index) => ({
      loc: `${SITE_URL}/posts/page/${index + 2}/`,
      lastmod: latest,
    })),
    { loc: `${SITE_URL}/tags/`, lastmod: latest },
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
