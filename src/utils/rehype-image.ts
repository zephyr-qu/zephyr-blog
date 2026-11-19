import type { Element, Root } from "hast";

/**
 * 给正文图片加懒加载与样式类。
 *
 * 以前这里还会 readFileSync 打开 public/ 下的 SVG、用正则猜 viewBox 尺寸，再把
 * 图片包进 <figure> 并生成 figcaption —— 尺寸交给浏览器和 CSS，居中与间距在
 * post.css 里用一条规则解决即可。
 */
export function rehypeImageOptimize() {
  return (tree: Root) => {
    visit(tree);
  };
}

function visit(node: Root | Element) {
  if (!("children" in node) || !Array.isArray(node.children)) return;
  for (const child of node.children) {
    if (child.type !== "element") continue;
    if (child.tagName === "img") {
      enhance(child);
      continue;
    }
    visit(child);
  }
}

function enhance(img: Element) {
  img.properties = img.properties ?? {};
  img.properties.loading = "lazy";
  img.properties.decoding = "async";

  const className = img.properties.className;
  const list = Array.isArray(className)
    ? className.map(String)
    : typeof className === "string"
      ? [className]
      : [];
  if (!list.includes("post-image")) list.push("post-image");
  img.properties.className = list;
}
