import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { Element, Root } from "hast";
import { describe, expect, it } from "vitest";

import { rehypeImageOptimize } from "../src/utils/rehype-image";

const img = (src: string): Element => ({
  type: "element",
  tagName: "img",
  properties: { src },
  children: [],
});

const root = (...children: Element[]): Root => ({
  type: "root",
  children,
});

/** 从真实资源读宽高，这样调整图尺寸时测试不会假装失败。 */
function svgSize(relative: string) {
  const svg = readFileSync(join(process.cwd(), "public", relative), "utf8");
  const [, width, height] = svg.match(/width="(\d+)" height="(\d+)"/) ?? [];
  return { width: Number(width), height: Number(height) };
}

const enhance = (tree: Root) => rehypeImageOptimize()(tree);

describe("rehypeImageOptimize", () => {
  it("首图抢首屏，后续图懒加载", () => {
    const tree = root(
      img("/diagrams/flowchart.svg"),
      img("/diagrams/pie-chart.svg"),
    );
    enhance(tree);

    const [first, second] = tree.children as Element[];
    expect(first.properties?.loading).toBe("eager");
    expect(first.properties?.fetchpriority).toBe("high");
    expect(second.properties?.loading).toBe("lazy");
    // 尺寸和加载策略是两件事：每张图都该 async 解码
    expect(first.properties?.decoding).toBe("async");
    expect(second.properties?.decoding).toBe("async");
  });

  it("本地 SVG 从 public/ 读出宽高，消掉 CLS", () => {
    const expected = svgSize("diagrams/flowchart.svg");
    const tree = root(img("/diagrams/flowchart.svg"));
    enhance(tree);

    const [first] = tree.children as Element[];
    expect(expected.width).toBeGreaterThan(0);
    expect(first.properties?.width).toBe(expected.width);
    expect(first.properties?.height).toBe(expected.height);
  });

  it("远端图与读不到的本地图跳过尺寸，但不跳过加载策略", () => {
    const tree = root(
      img("https://example.com/a.png"),
      img("/diagrams/missing.svg"),
    );
    enhance(tree);

    const [remote, missing] = tree.children as Element[];
    expect(remote.properties?.width).toBeUndefined();
    expect(remote.properties?.height).toBeUndefined();
    expect(missing.properties?.width).toBeUndefined();
    expect(remote.properties?.loading).toBe("eager");
    expect(missing.properties?.loading).toBe("lazy");
    expect(remote.properties?.className).toContain("post-image");
  });

  it("重复处理不叠加 class", () => {
    const tree = root(img("/diagrams/flowchart.svg"));
    enhance(tree);
    enhance(tree);

    const [first] = tree.children as Element[];
    const classes = first.properties?.className as string[];
    expect(classes.filter((name) => name === "post-image")).toHaveLength(1);
  });
});
