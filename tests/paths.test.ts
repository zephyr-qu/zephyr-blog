import { describe, expect, it } from "vitest";

import { postPath, tagPath } from "../src/utils/paths";
import removeTrailingSlash from "../src/utils/removeTrailingSlash";

describe("postPath", () => {
  it("统一带尾斜杠，与静态产物 /posts/<id>/index.html 对齐", () => {
    expect(postPath("untitled")).toBe("/posts/untitled/");
    expect(postPath("06-example")).toBe("/posts/06-example/");
  });
});

describe("tagPath", () => {
  it("标签先编码再拼，空格与中文不会拼出坏 URL", () => {
    expect(tagPath("astro")).toBe("/tags/astro/");
    expect(tagPath("a b")).toBe("/tags/a%20b/");
    expect(tagPath("中文")).toBe(`/tags/${encodeURIComponent("中文")}/`);
  });

  it("XML/HTML 里的特殊字符被编码，不靠下游转义兜底", () => {
    expect(tagPath("a&b")).toBe("/tags/a%26b/");
    expect(tagPath("c++")).toBe("/tags/c%2B%2B/");
  });
});

describe("removeTrailingSlash", () => {
  it("根路径回落到 /，否则首页导航永远不高亮", () => {
    expect(removeTrailingSlash("/")).toBe("/");
    expect(removeTrailingSlash("/posts/")).toBe("/posts");
    expect(removeTrailingSlash("/posts")).toBe("/posts");
    expect(removeTrailingSlash("/posts/page/2/")).toBe("/posts/page/2");
  });
});
