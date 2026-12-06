import { SITE_URL } from "../data/config";

/**
 * robots.txt 端点。
 *
 * 与 sitemap.xml.ts 同源：Sitemap 地址跟着 SITE_URL 走，不会和真实域名脱节。
 * 内容只有三行，之前由 astro-robots-txt 生成——那个包只有 1.0.0 一个版本、
 * 2023 年后未更新，还把 zod ^3 带进依赖树（pnpm-workspace.yaml 里那条 DoS
 * override 就是为它加的）。改成静态端点后少一个依赖、少一条 override。
 */
export function GET() {
  const body = `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain" },
  });
}
