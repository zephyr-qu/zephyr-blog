import type { Element, Root } from "hast";

/**
 * 给 Shiki 代码块加上语言标签。
 *
 * 语言本来就在构建产物里（Shiki 写在 `<pre>` 上的 `data-language`），之前是客户端
 * 每次页面加载扫一遍 `<pre>` 再插一个 span，纯属把构建期信息挪到运行时。
 */
export function rehypeCodeLabels() {
  return (tree: Root) => {
    visit(tree);
  };
}

function visit(node: Root | Element) {
  if (!("children" in node) || !Array.isArray(node.children)) return;
  for (const child of node.children) {
    if (child.type !== "element") continue;
    if (child.tagName === "pre") {
      addLabel(child);
      continue;
    }
    visit(child);
  }
}

function classList(value: Element["properties"][string]): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string") return [value];
  return [];
}

function addLabel(pre: Element) {
  const props = pre.properties ?? {};

  // 只认 Shiki 写在 <pre> 上的 data-language：Astro 的内置 rehype-shiki 排在用户
  // rehype 插件之前，普通代码块到这里时 <code> 上的 language-* 类已经被吃掉了。
  // 被 excludeLangs 排除的块（math、mermaid 这类）没走 Shiki、不带 data-language，
  // 也就不加标签。
  const lang = typeof props.dataLanguage === "string" ? props.dataLanguage : "";
  if (!lang) return;

  const alreadyLabelled = pre.children.some(
    (child) =>
      child.type === "element" &&
      classList(child.properties?.className).includes("code-lang-label"),
  );
  if (alreadyLabelled) return;

  pre.children.unshift({
    type: "element",
    tagName: "span",
    properties: { className: ["code-lang-label"] },
    children: [{ type: "text", value: lang }],
  });
}
