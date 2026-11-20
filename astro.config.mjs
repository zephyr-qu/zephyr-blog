import robotsTxt from "astro-robots-txt";
import cloudflare from "@astrojs/cloudflare";
import { defineConfig } from "astro/config";
import { SITE_URL } from "./src/data/config";
import { unified } from "@astrojs/markdown-remark";
import rehypeSlug from "rehype-slug";
import { rehypeImageOptimize } from "./src/utils/rehype-image";
import { rehypeCodeLabels } from "./src/utils/rehype-code-labels";
import mdx from "@astrojs/mdx";

import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  // 静态站点用不到会话与运行时图片转换，显式关掉：否则 deploy 时会要求
  // 创建 SESSION(KV) / IMAGES 绑定。站点图片只有 SVG，passthrough 足够。
  adapter: cloudflare({ imageService: "passthrough" }),
  session: false,

  // Prefetch ahead of the click, but only for links marked data-astro-prefetch:
  // nav, post cards, pagination. prefetchAll would also pull every tag link and
  // /rss.xml on load (13 extra requests on /posts), which costs bandwidth for
  // pages most visitors never open. HTML carries a short max-age (see
  // public/_headers), so a prefetched page is served from cache on navigation.
  prefetch: {
    defaultStrategy: "viewport",
    prefetchAll: false,
  },

  integrations: [
    robotsTxt({
      sitemap: `${SITE_URL}/sitemap.xml`,
    }),
    mdx(),
  ],

  site: SITE_URL,

  markdown: {
    processor: unified({
      rehypePlugins: [rehypeSlug, rehypeImageOptimize, rehypeCodeLabels],
    }),
    syntaxHighlight: {
      type: "shiki",
    },
    shikiConfig: {
      themes: {
        dark: "nord",
        light: "github-light",
      },
      wrap: false,
    },
  },

  vite: {
    plugins: [tailwindcss()],
  },
});
