export const SITE_URL = "https://www.zephyrqu.top";
export const SITE_TITLE = "Zephyr's Blog";
/**
 * 站点默认语言（BCP 47）：英文。
 * 首页 `<html lang>`、WebSite.inLanguage，以及文章未写 lang 时都读这里。
 * 某篇要中文，在 frontmatter 写 lang: "zh-CN"，不写就保持英文。
 * 列表页不读这个默认值，主语言由 posts.primaryLang 从各篇已写明的 lang 汇总。
 */
export const SITE_LANG = "en";
export const SITE_DESCRIPTION =
  "A personal blog by a Chinese full-stack developer — sharing insights on Java, TypeScript, Flutter, and Vibe Coding.";
/** X 账号 handle，twitter:site / twitter:creator 只接受 @ 开头的 handle。 */
export const SITE_TWITTER_HANDLE = "@zephyr_qu";

export const SITE_AUTHOR = "Zephyr";
/**
 * 作者主页：OG 的 article:author 与 JSON-LD 的 Person.url 都要 URL 而不是人名，
 * 这里指到 GitHub 主页（presentation 里的社交链接之一）。
 */
export const SITE_AUTHOR_URL = "https://github.com/zephyr-qu";
export const SITE_OG_IMAGE = "/opengraph-image.png";
export const SITE_OG_IMAGE_ALT =
  "Zephyr's Blog — notes on code, craft and shipping";
