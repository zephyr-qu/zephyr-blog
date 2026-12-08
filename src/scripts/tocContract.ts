/**
 * 目录的 DOM 契约：行为脚本、两个 Astro 组件与 toc.css 靠这些名字连起来。
 *
 * 此前这些字面量散在 toc.ts + 两个组件里：脚本用 `if (btn) btn.addEventListener`
 * 兜底，组件里改错一个属性名只会让按钮静默失效，类型检查和测试都看不见。
 * 现在属性名由组件从这里取、选择器由脚本从这里拼，改一处两边同时生效。
 *
 * toc.css 无法 import TS，四个类名仍需同步（见该文件对应规则）。
 */
export const TOC = {
  /** 目录链接：宽屏侧栏与窄屏抽屉共用同一批。 */
  linkAttr: "data-toc-link",
  drawerAttr: "data-toc-drawer",
  /** 伪元素的刻度文字：toc.css 用 content: attr() 读取。 */
  textAttr: "data-text",
  overlayAttr: "data-toc-overlay",
  openAttr: "data-toc-open",
  closeAttr: "data-toc-close",
  /** 抽屉打开态：脚本切类，CSS 用 html:has(...) 锁滚动。 */
  openClass: "is-open",
  /** 遮罩打开态。 */
  overlayClass: "open",
  /** 当前小节高亮。 */
  activeClass: "active",
  /** 抽屉内链接：首链接聚焦与焦点锁都要找它。 */
  linkClass: "toc-link",
} as const;
