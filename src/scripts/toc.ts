/**
 * 目录行为：滚动高亮、平滑跳转、抽屉状态机。
 *
 * 目录在 DOM 里是两个组件：宽屏的 .toc-sidebar（流内 sticky 列）和窄屏的
 * .toc-drawer（fixed 抽屉 + 遮罩 + 浮窗）。两个组件的链接都由 TocList 渲染，
 * 都带 data-toc-link，高亮一次改写全部，所以点开抽屉看到的选中项和侧栏永远同步。
 *
 * 用到的数据属性与类名全部来自 TOC（scripts/tocContract），组件也 imports 同一份。
 * 幂等：首屏与每次 ClientRouter 导航后都重新查询 DOM；document 级监听只注册
 * 一次，否则会叠加。IntersectionObserver 没有清理回调，必须在下次 init 前
 * disconnect，所以 dispose 留在这个模块里。
 */
import { onPageLoad, setupOnce } from "./pageLifecycle";
import { TOC } from "./tocContract";

const ACTIVE_OFFSET = 96;

type Current = { closeDrawer: (restoreFocus?: boolean) => void };
const current: Current = { closeDrawer: function () {} };
let dispose: (() => void) | null = null;

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function tocLinks(): HTMLElement[] {
  return Array.from(
    document.querySelectorAll<HTMLElement>(`[${TOC.linkAttr}]`),
  );
}

/** 从链接 href 里收集标题元素（两个容器的链接指向同一批标题，去重）。 */
function collectHeadings(links: HTMLElement[]): HTMLElement[] {
  const seen = new Set<string>();
  const headings: HTMLElement[] = [];
  links.forEach(function (link) {
    const href = link.getAttribute("href");
    if (!href || href === "#") return;
    const id = href.slice(1);
    if (seen.has(id)) return;
    const el = document.getElementById(id);
    if (!el) return;
    seen.add(id);
    headings.push(el);
  });
  return headings;
}

function scrollToHeading(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  window.scrollTo({
    top: target.getBoundingClientRect().top + window.scrollY - ACTIVE_OFFSET,
    behavior: prefersReducedMotion() ? "auto" : "smooth",
  });
  // 只改 URL，不新增历史条目；history.state 必须原样传回，否则抹掉
  // ClientRouter 写入的 {index} 状态。
  history.replaceState(history.state, "", "#" + id);
}

function initToc() {
  if (dispose) {
    dispose();
    dispose = null;
  }
  current.closeDrawer = function () {};

  const links = tocLinks();
  if (links.length === 0) return;

  const drawer = document.querySelector<HTMLElement>(`[${TOC.drawerAttr}]`);
  const overlay = document.querySelector<HTMLElement>(`[${TOC.overlayAttr}]`);
  const openBtn = document.querySelector<HTMLElement>(`[${TOC.openAttr}]`);
  const closeBtn = document.querySelector<HTMLElement>(`[${TOC.closeAttr}]`);

  const headings = collectHeadings(links);

  /* ── 当前小节高亮：一次改写所有容器的同 href 链接 ── */
  function currentHeadingId(): string | null {
    for (let i = headings.length - 1; i >= 0; i--) {
      const h = headings[i];
      if (h && h.getBoundingClientRect().top <= ACTIVE_OFFSET) return h.id;
    }
    // 还没滚到第一个标题时落在第一节，否则顶部整条刻度没有任何文字
    return headings[0] ? headings[0].id : null;
  }

  function setActive(id: string | null) {
    tocLinks().forEach(function (link) {
      const isActive = id != null && link.getAttribute("href") === "#" + id;
      link.classList.toggle(TOC.activeClass, isActive);
      // 高亮不能只靠颜色：读屏也要知道当前在哪一节
      if (isActive) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  let observer: IntersectionObserver | null = null;
  if (headings.length > 0) {
    observer = new IntersectionObserver(
      function () {
        setActive(currentHeadingId());
      },
      { rootMargin: "-" + ACTIVE_OFFSET + "px 0px -65% 0px", threshold: 0 },
    );
    headings.forEach(function (h) {
      observer!.observe(h);
    });
  }

  /* ── 抽屉（滚动锁由 CSS 的 html:has(.is-open) 负责） ── */
  function focusFirstLink() {
    if (!drawer || !drawer.classList.contains(TOC.openClass)) return;
    const first = drawer.querySelector<HTMLElement>(`.${TOC.linkClass}`);
    if (!first) return;
    first.focus();
    if (document.activeElement === first) return;
    // 从 hidden 切到 visible 的那一刻 focus() 可能被忽略，稍后补一次
    setTimeout(function () {
      if (drawer.classList.contains(TOC.openClass)) first.focus();
    }, 50);
  }

  function openDrawer() {
    if (!drawer || !overlay) return;
    drawer.classList.add(TOC.openClass);
    overlay.classList.add(TOC.overlayClass);
    if (openBtn) openBtn.setAttribute("aria-expanded", "true");
    // 窄屏这是模态层：告诉读屏是对话框，焦点锁在里面（见下面的 Tab 处理）
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "true");
    setTimeout(focusFirstLink, 0);
  }

  /** restoreFocus：显式关闭时把焦点还给浮窗；点目录跳转时不能抢焦点 */
  function closeDrawer(restoreFocus?: boolean) {
    if (!drawer || !overlay) return;
    const wasOpen = drawer.classList.contains(TOC.openClass);
    drawer.classList.remove(TOC.openClass);
    overlay.classList.remove(TOC.overlayClass);
    drawer.removeAttribute("role");
    drawer.removeAttribute("aria-modal");
    if (openBtn) openBtn.setAttribute("aria-expanded", "false");
    if (wasOpen && restoreFocus && openBtn) openBtn.focus();
  }
  current.closeDrawer = closeDrawer;

  if (drawer) {
    drawer.addEventListener("click", function (e: Event) {
      const target = e.target;
      if (!target || !(target instanceof Element)) return;
      if (!target.closest(`[${TOC.linkAttr}]`)) return;
      closeDrawer();
    });
  }
  if (openBtn) openBtn.addEventListener("click", openDrawer);
  if (closeBtn)
    closeBtn.addEventListener("click", function () {
      closeDrawer(true);
    });
  if (overlay)
    overlay.addEventListener("click", function () {
      closeDrawer(true);
    });

  dispose = function () {
    if (observer) observer.disconnect();
  };
}

/* document 级监听只装一次：点击（两个容器共用）、keydown */
setupOnce("toc", function () {
  document.addEventListener("click", function (e: Event) {
    const target = e.target;
    if (!target || !(target instanceof Element)) return;
    const link = target.closest<HTMLElement>(`[${TOC.linkAttr}]`);
    if (!link) return;
    const href = link.getAttribute("href");
    if (!href || !href.startsWith("#")) return;
    e.preventDefault();
    scrollToHeading(href.slice(1));
  });

  document.addEventListener("keydown", function (e: KeyboardEvent) {
    if (e.key === "Escape") {
      current.closeDrawer(true);
      return;
    }
    if (e.key !== "Tab") return;

    // 抽屉开着时 Tab 只在抽屉内部循环，跑不到背后的正文
    const drawer = document.querySelector<HTMLElement>(`[${TOC.drawerAttr}]`);
    if (!drawer || !drawer.classList.contains(TOC.openClass)) return;

    const focusables = Array.from(
      drawer.querySelectorAll<HTMLElement>(
        'a[href], button, [tabindex]:not([tabindex="-1"])',
      ),
    ).filter(function (el) {
      return el.getClientRects().length > 0;
    });
    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement as HTMLElement | null;
    const outside = !active || !drawer.contains(active);

    if (!e.shiftKey && (outside || active === last)) {
      e.preventDefault();
      first.focus();
    } else if (e.shiftKey && (outside || active === first)) {
      e.preventDefault();
      last.focus();
    }
  });
});

onPageLoad(initToc);

export { initToc };
