import rss from "@astrojs/rss";
import { getPublishedPosts } from "@/utils/posts";
import { postPath } from "@/utils/paths";
import { SITE_URL, SITE_TITLE, SITE_DESCRIPTION } from "@/data/config";

export async function GET() {
  const published = await getPublishedPosts();

  return rss({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site: SITE_URL,
    items: published.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.publishedAt,
      link: postPath(post.id),
    })),
  });
}
