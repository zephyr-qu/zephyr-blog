/** @type {import("prettier").Config} */
export default {
  // prettier-plugin-tailwindcss 必须放在最后：它要在其它插件解析完类名后重排 class。
  plugins: ["prettier-plugin-astro", "prettier-plugin-tailwindcss"],
  // Tailwind v4 没有 tailwind.config.js，插件靠这份入口 CSS 找到主题变量与自定义变体。
  tailwindStylesheet: "./src/styles/tailwind.css",
  overrides: [{ files: "*.astro", options: { parser: "astro" } }],
};
