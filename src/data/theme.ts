/**
 * 站点配色：直接写 Tailwind 类名。
 *
 * 原先这里是「颜色名 → 16 色映射表」的三层间接（theme.ts + utils/types/tailwind.ts
 * + utils/mapVariants.ts，约 84 行），只为产出 3 个常量；映射表里没用到的 30 个
 * 颜色类还会被 Tailwind 扫进 CSS（构建产物中确实多出 32 条规则）。
 */
const theme = {
  blur: {
    top: "bg-orange-500",
    bottom: "bg-violet-500",
  },
} as const;

export default theme;
