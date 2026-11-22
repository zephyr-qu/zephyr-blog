# Zephyr's Blog

基于 [Astro](https://astro.build) 的个人博客：静态生成，部署到 Cloudflare Workers。

## 技术栈

- **Astro 7** + MDX，`output: static`，整站预渲染
- **Tailwind CSS v4**：CSS-first 主题变量写在 `src/styles/tailwind.css`，不再有 `tailwind.config.js`
- **Shiki** 代码高亮（`nord` / `github-light` 双主题），语言标签与复制按钮在构建期生成
- **@astrojs/cloudflare** 适配器 + wrangler，产出 Workers Static Assets
- sitemap / RSS / robots.txt 构建时生成
- 自托管字体，按字重做静态子集

## 命令

| 命令                   | 说明                                            |
| ---------------------- | ----------------------------------------------- |
| `pnpm dev`             | 开发服务器                                      |
| `pnpm build`           | 构建到 `dist/`                                  |
| `pnpm check`           | `astro check`，类型与模板诊断                   |
| `pnpm format`          | Prettier 格式化整个仓库                         |
| `pnpm format:check`    | 只检查格式（CI 执行）                           |
| `pnpm new-post "标题"` | 生成带编号的 Markdown 草稿                      |
| `pnpm preview`         | 构建后用 `wrangler dev` 在 Workers 运行时里预览 |
| `pnpm deploy`          | 构建并部署到 Cloudflare Workers                 |

## 写文章

```bash
pnpm new-post "文章标题"
```

脚本会在 `src/content/posts/` 下生成 `NN-标题.md`，默认 `isPublish: false` + `isDraft: true`，写完把 `isPublish` 改为 `true` 才会出现在站点上。

front matter 字段（schema 见 `src/content.config.ts`）：

| 字段          | 必填 | 说明                                                            |
| ------------- | ---- | --------------------------------------------------------------- |
| `title`       | ✓    | 标题                                                            |
| `publishedAt` | ✓    | 发布日期（`YYYY-MM-DD`）。晚于当前时间不会进入构建              |
| `description` | ✓    | 摘要，同时用于列表、RSS 与 `<meta name="description">`          |
| `tags`        |      | 标签数组，自动转小写去重；每个标签生成 `/tags/<tag>/`           |
| `lang`        |      | 页面语言，默认 `en`；中文文章请写 `zh-CN`                       |
| `isPublish`   | ✓    | 发布开关                                                        |
| `isDraft`     |      | 草稿标记，默认 `false`；为 `true` 时不构建                      |
| `isFeatured`  |      | 置顶，默认 `false`；置顶文章固定显示在 `/posts/` 顶部           |
| `updatedAt`   |      | 最后更新时间，作为 sitemap 的 `lastmod`，缺省用 `publishedAt`   |
| `slug`        |      | 覆盖由文件名推导的路由 id，例如 `untitled` → `/posts/untitled/` |

## 配置

- `src/data/config.ts`：站点 URL、标题、描述、X handle、OG 图
- `src/data/presentation.ts`：首页邮箱、标题、头像、自介文案、社交链接。自介写成 `intro` 片段数组，`emphasis: true` 的片段会渲染成橙色 `<em>`
- `src/data/projects.ts`：首页项目列表（版本标签、是否近期项目）
- `src/styles/tailwind.css`：颜色、字体与全部主题变量

## 部署

`pnpm deploy` 走 `wrangler deploy`，配置在 `wrangler.jsonc`：

- `assets.not_found_handling: "404-page"` 让 `dist/client/404.html` 真正生效
- 构建时适配器会生成 `.wrangler/deploy/config.json`，wrangler 据此使用 `dist/client` 下的完整配置
- `public/_headers` 定义缓存与安全头：`/_astro/*` 永久缓存，`/fonts/*` 等静态资源 30 天，HTML 60 秒；副作用是新文章最多延迟 60 秒可见

## 目录结构

```
src/
├── components/        # UI 组件（含 seo/ 与 shared/）
├── content/posts/     # 文章（Markdown / MDX）
├── data/              # 站点、首页与项目配置
├── layouts/           # 页面布局
├── pages/             # 路由页面
├── styles/            # Tailwind 主题、字体与正文样式
└── utils/             # 文章查询、路径、阅读时间与 rehype 插件
public/
├── _headers           # Cloudflare 缓存与安全头
├── diagrams/          # 文章里的 SVG 图表
├── fonts/             # 字体子集（勿手改）
└── opengraph-image.png
scripts/
├── new-post.js        # 新建文章
└── optimize-fonts.sh  # 重新生成字体子集
```

## 字体

`public/fonts/` 下的文件由 `scripts/optimize-fonts.sh` 生成（需要 Python 的 `fonttools` 与 `brotlicffi`），按字重实例化并去掉 hinting。新增字重时同时改脚本里的权重列表和 `src/styles/fonts.css`。

## 代码风格

Prettier 统一格式化，插件为 `prettier-plugin-astro` 与 `prettier-plugin-tailwindcss`（配置见 `.prettierrc.mjs`）。CI 在 `astro check` 与构建之前先跑 `pnpm format:check`。
