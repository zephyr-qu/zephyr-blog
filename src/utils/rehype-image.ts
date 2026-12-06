import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { Element, Root } from "hast";

/**
 * 给正文图片补尺寸、加载策略与样式类。
 *
 * 尺寸是必须的：没有 width/height 的图片在字节到达前高度按 0 算，图片一出现就把
 * 下面的内容整块推开（CLS）。Astro 的 <Image> 只处理组件，Markdown 里的 ![]()
 * 走的是这条 rehype 路径，所以在这里从 public/ 读原始 SVG 拿尺寸。
 *
 * 只处理能确定尺寸的本地 SVG：远端图片、位图、读不到文件的一律跳过——写错尺寸
 * 比不写更糟。
 */

const sizeCache = new Map<string, { width: number; height: number } | null>();

/** 从 public/ 下的 SVG 读出宽高；本地文件之外的输入一律返回 null。 */
function localSvgSize(src: string) {
  if (!src.startsWith("/") || src.includes("..")) return null;
  const path = src.split("#")[0].split("?")[0];
  if (!path.endsWith(".svg")) return null;

  if (sizeCache.has(path)) return sizeCache.get(path) ?? null;

  let size: { width: number; height: number } | null = null;
  try {
    size = parseSvgSize(
      readFileSync(join(process.cwd(), "public", path), "utf8"),
    );
  } catch {
    size = null;
  }
  sizeCache.set(path, size);
  return size;
}

function parseSvgSize(svg: string) {
  const tag = svg.match(/<svg\b[^>]*>/i)?.[0] ?? "";
  // 前面必须是空白：否则 stroke-width="2" 会被当成 width
  const attr = (name: string) =>
    tag.match(new RegExp(`\\s${name}="([^"]*)"`, "i"))?.[1] ?? "";
  const px = (value: string) => {
    const match = value.match(/^(\d+(?:\.\d+)?)(?:px)?$/);
    return match ? Math.round(Number(match[1])) : null;
  };

  const width = px(attr("width"));
  const height = px(attr("height"));
  if (width && height) return { width, height };

  // width="100%" 这类落不到像素值时退回 viewBox
  const viewBox = attr("viewBox")
    .split(/[\s,]+/)
    .map(Number);
  if (viewBox.length === 4 && viewBox[2] > 0 && viewBox[3] > 0) {
    return { width: Math.round(viewBox[2]), height: Math.round(viewBox[3]) };
  }
  return null;
}

export function rehypeImageOptimize() {
  return (tree: Root) => {
    // 一篇里只有第一张图值得抢首屏，后面的交给浏览器懒加载
    visit(tree, { seen: 0 });
  };
}

function visit(node: Root | Element, state: { seen: number }) {
  if (!("children" in node) || !Array.isArray(node.children)) return;
  for (const child of node.children) {
    if (child.type !== "element") continue;
    if (child.tagName === "img") {
      enhance(child, state);
      continue;
    }
    visit(child, state);
  }
}

function enhance(img: Element, state: { seen: number }) {
  img.properties = img.properties ?? {};

  const isFirst = state.seen === 0;
  state.seen += 1;
  if (isFirst) {
    img.properties.loading = "eager";
    img.properties.fetchpriority = "high";
  } else {
    img.properties.loading = "lazy";
  }
  img.properties.decoding = "async";

  const src = typeof img.properties.src === "string" ? img.properties.src : "";
  const size = src ? localSvgSize(src) : null;
  if (size) {
    img.properties.width = size.width;
    img.properties.height = size.height;
  }

  const className = img.properties.className;
  const list = Array.isArray(className)
    ? className.map(String)
    : typeof className === "string"
      ? [className]
      : [];
  if (!list.includes("post-image")) list.push("post-image");
  img.properties.className = list;
}
