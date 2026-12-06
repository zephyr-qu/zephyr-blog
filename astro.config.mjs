import cloudflare from "@astrojs/cloudflare";
import { defineConfig, fontProviders } from "astro/config";
import { SITE_URL } from "./src/data/config";
import { unified } from "@astrojs/markdown-remark";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeExternalLinks from "rehype-external-links";
import { rehypeImageOptimize } from "./src/utils/rehype-image";
import { rehypeCodeLabels } from "./src/utils/rehype-code-labels";
import mdx from "@astrojs/mdx";

import tailwindcss from "@tailwindcss/vite";

// 与 scripts/optimize-fonts.sh 的 --unicodes 保持一致：脚本裁字形，这里告诉
// 浏览器每个文件覆盖哪些码位。两处不同步会出现「文件里有、CSS 说不管」的错配。
const LATIN_UNICODES = [
  "U+0000-00FF",
  "U+0131",
  "U+0152-0153",
  "U+02BB-02BC",
  "U+02C6",
  "U+02DA",
  "U+02DC",
  "U+0304",
  "U+0308",
  "U+0329",
  "U+2000-206F",
  "U+20AC",
  "U+2122",
  "U+2191",
  "U+2193",
  "U+2212",
  "U+2215",
  "U+FEFF",
  "U+FFFD",
];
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

  // Speculation Rules 客户端预渲染：prefetch 的进阶版，Chromium 会把视口内
  // 标记了 data-astro-prefetch 的链接整页渲染好，导航时直接换文档。
  // 实验特性：不支持 Speculation Rules 的浏览器自动退回 prefetch 策略；
  // 代价是可能为没人访问的页面付出渲染与内存。
  experimental: {
    clientPrerender: true,
  },

  integrations: [mdx()],

  site: SITE_URL,

  // 字体：Astro Fonts API 生成 @font-face、CSS 变量与 preload（见 Layout 的 <Font>）。
  // 文件放 src/assets/fonts —— 官方明确不要放 public/，构建时会重复拷贝一份。
  // 字形裁剪仍由 scripts/optimize-fonts.sh 负责：local provider 只声明 variants，
  // 不裁字形（subsets 只对 google/fontsource 这类远程 provider 生效）。
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Open Sans",
      cssVariable: "--font-open-sans",
      weights: [400, 600, 700],
      styles: ["normal"],
      display: "swap",
      fallbacks: ["system-ui", "sans-serif"],
      optimizedFallbacks: true,
      unicodeRange: LATIN_UNICODES,
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/open-sans-latin-400.woff2"],
            weight: 400,
          },
          {
            src: ["./src/assets/fonts/open-sans-latin-600.woff2"],
            weight: 600,
          },
          {
            src: ["./src/assets/fonts/open-sans-latin-700.woff2"],
            weight: 700,
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: "Playfair Display",
      cssVariable: "--font-playfair",
      weights: [400, 600],
      styles: ["normal"],
      display: "swap",
      fallbacks: ["Georgia", "serif"],
      optimizedFallbacks: true,
      unicodeRange: LATIN_UNICODES,
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/playfair-display-latin-400.woff2"],
            weight: 400,
          },
          {
            src: ["./src/assets/fonts/playfair-display-latin-600.woff2"],
            weight: 600,
          },
        ],
      },
    },
  ],

  markdown: {
    processor: unified({
      rehypePlugins: [
        rehypeSlug,
        [
          rehypeAutolinkHeadings,
          {
            behavior: "append",
            // 锚链接内容留空、# 由 CSS 画：注入文本节点会被 Astro 后面的标题收集
            // 当成标题文字，TOC 就会变成「文本格式#」。
            properties: {
              className: ["heading-anchor"],
              ariaHidden: "true",
              tabIndex: -1,
            },
            content: [],
          },
        ],
        [
          rehypeExternalLinks,
          {
            target: "_blank",
            // 插件默认 rel 是 ["nofollow"]，会把引用来源一并打成不跟随。
            rel: ["noopener", "noreferrer"],
            // 同域绝对地址不算外链，只有真的指向别处才加 target/rel。
            test: (element) => {
              const href = element.properties?.href;
              if (typeof href !== "string") return false;
              try {
                const url = new URL(href, SITE_URL);
                return url.origin !== new URL(SITE_URL).origin;
              } catch {
                return true;
              }
            },
          },
        ],
        rehypeImageOptimize,
        rehypeCodeLabels,
      ],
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
