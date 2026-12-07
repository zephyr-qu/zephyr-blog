import { describe, expect, it } from "vitest";

import { extraPostPageNumbers, getPostPage } from "./pagination";

type Row = { id: string; data: { isFeatured: boolean } };

function post(id: string, isFeatured = false): Row {
  return { id, data: { isFeatured } };
}

describe("extraPostPageNumbers", () => {
  it("emits nothing when the index already holds every regular post", () => {
    expect(extraPostPageNumbers([])).toEqual([]);
    expect(extraPostPageNumbers([post("a", true), post("b", true)])).toEqual(
      [],
    );
    expect(extraPostPageNumbers([post("a"), post("b"), post("c")])).toEqual([]);
  });

  it("starts at 2 and ignores featured posts", () => {
    expect(
      extraPostPageNumbers([
        post("pin", true),
        post("a"),
        post("b"),
        post("c"),
        post("d"),
      ]),
    ).toEqual([2]);
    expect(
      extraPostPageNumbers([
        post("a"),
        post("b"),
        post("c"),
        post("d"),
        post("e"),
        post("f"),
        post("g"),
      ]),
    ).toEqual([2, 3]);
  });
});

describe("getPostPage", () => {
  const posts = [post("pin", true), post("a"), post("b"), post("c"), post("d")];

  it("keeps an empty site on page 1", () => {
    expect(getPostPage([], 1)).toEqual({
      currentPage: 1,
      totalPages: 1,
      featured: [],
      posts: [],
    });
  });

  it("treats a missing or non-positive page as page 1", () => {
    expect(getPostPage(posts, Number.NaN).currentPage).toBe(1);
    expect(getPostPage(posts, 0).currentPage).toBe(1);
    expect(getPostPage(posts, 0).featured.map((item) => item.id)).toEqual([
      "pin",
    ]);
  });

  it("shows featured posts only on page 1 and pages the rest by threes", () => {
    const first = getPostPage(posts, 1);
    expect(first.totalPages).toBe(2);
    expect(first.featured.map((item) => item.id)).toEqual(["pin"]);
    expect(first.posts.map((item) => item.id)).toEqual(["a", "b", "c"]);

    const second = getPostPage(posts, 2);
    expect(second.featured).toEqual([]);
    expect(second.posts.map((item) => item.id)).toEqual(["d"]);
  });

  it("returns an empty list past the last page instead of undefined", () => {
    const page = getPostPage(posts, 99);
    expect(page.posts).toEqual([]);
    expect(page.totalPages).toBe(2);
  });

  it("keeps a site with only featured posts on a single page", () => {
    const page = getPostPage([post("x", true), post("y", true)], 1);
    expect(page.featured.map((item) => item.id)).toEqual(["x", "y"]);
    expect(page.posts).toEqual([]);
    expect(page.totalPages).toBe(1);
  });
});
