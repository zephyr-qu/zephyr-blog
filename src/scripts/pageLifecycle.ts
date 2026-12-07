/**
 * 客户端脚本的生命周期薄封装。
 *
 * Astro 把组件里的 `<script>` 打成模块，一次访问只执行一次。document 一直存活，
 * 所以 document 级监听不能写在每次都会跑的 page-load 里，否则叠 N 个。
 *
 * 分工：
 * - setupOnce：全局只装一次的东西（document 级监听、只查一次的静态状态）。
 * - onPageLoad：每次都该重跑的东西（导航后是新 DOM、新节点）。
 *
 * 标志位挂在 window 上。内联脚本可能重跑，那时模块作用域会重置，只有 window
 * 上的标记还在。这里没有清理回调。要在下次 page-load 之前断开观察器的脚本
 * 自己保存 dispose，并依赖「打包脚本只执行一次」让那个闭包活过换页。
 */

type ReadyFlags = Window & { __astroReadyFlags?: Record<string, boolean> };

/**
 * 同一个 key 在本页生命周期内只执行一次 `install`。
 * 首屏执行，后续客户端导航直接返回。
 */
export function setupOnce(key: string, install: () => void): void {
  const win = window as ReadyFlags;
  const flags = (win.__astroReadyFlags ??= {});
  if (flags[key]) return;
  flags[key] = true;
  install();
}

/**
 * 每次页面加载都跑一次：注册 `astro:page-load` 并立即执行。
 *
 * 必须写在 setupOnce 里面 —— 否则每次导航都会多叠一个监听，跑 N 遍。
 */
export function onPageLoad(run: () => void): void {
  document.addEventListener("astro:page-load", run);
  run();
}
