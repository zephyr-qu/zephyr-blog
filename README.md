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
- 主题变量在 `src/styles/tailwind.css`
- 主题变量在 `src/styles/tailwind.css`
