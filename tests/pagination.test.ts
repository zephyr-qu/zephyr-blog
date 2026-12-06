import { describe, expect, it } from "vitest";

import {
  POSTS_PER_PAGE,
  countPostPages,
  getPostPage,
} from "../src/utils/pagination";

/** 分页只关心 isFeatured 与顺序，这里给最小可用的替身，不构造完整文章。 */
type Pageable = { id: string; data: { isFeatured: boolean } };

const post = (id: string, isFeatured = false): Pageable => ({
  id,
  data: { isFeatured },
});

describe("countPostPages", () => {
  it("按每页篇数向上取整", () => {
    expect(POSTS_PER_PAGE).toBeGreaterThan(0);
    expect(
      countPostPages(
        Array.from({ length: POSTS_PER_PAGE }, (_, i) => post(`p${i}`)),
      ),
    ).toBe(1);
    expect(
      countPostPages(
        Array.from({ length: POSTS_PER_PAGE + 1 }, (_, i) => post(`p${i}`)),
      ),
    ).toBe(2);
  });

  it("没有文章时是 0 页", () => {
    expect(countPostPages([])).toBe(0);
  });

  it("置顶文章不占分页：只有置顶时为 0 页", () => {
    expect(countPostPages([post("a", true), post("b", true)])).toBe(0);
    expect(countPostPages([post("a", true), post("b"), post("c")])).toBe(1);
  });
});

describe("getPostPage", () => {
  const posts = [
    post("featured", true),
    post("a"),
    post("b"),
    post("c"),
    post("d"),
  ];

  it("第一页把置顶单独拎出来，正文只放非置顶的前 N 篇", () => {
    const page = getPostPage(posts, 1);

    expect(page.currentPage).toBe(1);
    expect(page.totalPages).toBe(2);
    expect(page.featured.map((p) => p.id)).toEqual(["featured"]);
    expect(page.posts.map((p) => p.id)).toEqual(["a", "b", "c"]);
  });

  it("后续页不重复展示置顶，接着上一页继续切", () => {
    const page = getPostPage(posts, 2);

    expect(page.featured).toEqual([]);
    expect(page.posts.map((p) => p.id)).toEqual(["d"]);
  });

  it("越界页返回空列表而不是 undefined", () => {
    const page = getPostPage(posts, 99);

    expect(page.posts).toEqual([]);
    expect(page.totalPages).toBe(2);
  });

  it("路由参数缺失或为 0 时按第一页处理，不静默产出空页", () => {
    const first = ["a", "b", "c"];

    expect(getPostPage(posts, Number.NaN).posts.map((p) => p.id)).toEqual(
      first,
    );
    expect(getPostPage(posts, 0).posts.map((p) => p.id)).toEqual(first);
    expect(getPostPage(posts, 0).currentPage).toBe(1);
    expect(getPostPage(posts, -2).posts.map((p) => p.id)).toEqual(first);
  });

  it("没有文章时仍然有第一页", () => {
    const page = getPostPage([], 1);

    expect(page.currentPage).toBe(1);
    expect(page.totalPages).toBe(1);
    expect(page.posts).toEqual([]);
    expect(page.featured).toEqual([]);
  });

  it("只有置顶文章时第一页有内容、没有分页", () => {
    const page = getPostPage([post("x", true), post("y", true)], 1);

    expect(page.featured.map((p) => p.id)).toEqual(["x", "y"]);
    expect(page.posts).toEqual([]);
    expect(page.totalPages).toBe(1);
  });
});
