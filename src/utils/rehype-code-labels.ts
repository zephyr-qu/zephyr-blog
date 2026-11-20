import type { Element, Root } from "hast";

/**
 * 给 Shiki 代码块加上语言标签。
 *
 * 语言本来就在构建产物里（`data-language` 或 `language-xxx` 类），之前是客户端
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

  let lang = typeof props.dataLanguage === "string" ? props.dataLanguage : "";
  // Shiki 还没跑时语言写在 <code class="language-js"> 上。
  if (!lang) {
    const code = pre.children.find(
      (child): child is Element =>
        child.type === "element" && child.tagName === "code",
    );
    const match = classList(code?.properties?.className).find((name) =>
      name.startsWith("language-"),
    );
    if (match) lang = match.slice("language-".length);
  }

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
