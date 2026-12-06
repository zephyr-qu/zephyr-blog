/**
 * 客户端脚本的生命周期薄封装。
 *
 * Astro 的 ClientRouter 每次客户端导航都会重新执行页面里的脚本，而 document
 * 一直存活。于是每个交互组件都自己写一遍「window.__xxxReady 幂等守卫 +
 * astro:page-load 重绑」，四份复制、四套命名，改一处就漏一处。
 *
 * 分工：
 * - setupOnce：全局只装一次的东西（document 级监听、只查一次的静态状态）。
 * - onPageLoad：每次都该重跑的东西（导航后是新 DOM、新节点）。
 *
 * 标志位仍然挂在 window 上，而不是模块作用域：脚本被重新执行时模块状态会跟着
 * 重置，只有 window 上的标记能跨导航存活。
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
