# Zephyr's Blog

基于 [Astro](https://astro.build)（MDX + Tailwind v4 + Shiki）的个人博客，静态生成后部署到 Cloudflare Workers。

## 开发

```bash
pnpm install
pnpm dev
```

其它命令：`pnpm build` / `pnpm check` / `pnpm test` / `pnpm format` / `pnpm preview`（Workers 运行时预览）/ `pnpm deploy`。

## 写文章

```bash
pnpm new-post "文章标题"
```

脚本会在 `src/content/posts/` 生成草稿，把 `status` 写 `published` 才会发布。

## 配置

- 站点信息在 `src/data/config.ts`
- 首页文案在 `src/data/presentation.ts`
- 项目列表在 `src/data/projects.ts`
- 设计 token（颜色、版心尺寸）在 `src/styles/index.css` 的 `@theme` 段

## 目录

- `src/pages/` 路由：一个文件对应一个 URL（`posts/[slug].astro`、`tags/[tag].astro`、`sitemap.xml.ts` 等）
- `src/content/posts/` 文章源文件；frontmatter schema 在 `src/content.config.ts`
- `src/components/` 组件：`toc/`、`seo/` 按用途分组，`shared/` 放通用小件，其余单文件直接放根
- `src/layouts/` 页面骨架
- `src/utils/` 纯函数；单测与被测模块同目录同名（`*.test.ts`）
- `src/scripts/` 客户端行为脚本
- `src/data/` 站点数据
- `src/styles/` 样式，入口是 `index.css`
- `src/assets/fonts/` 构建期处理的字体；`public/` 放不经构建管线的直出资源
- `scripts/` 仓库脚本：新建文章、字体字形裁剪
