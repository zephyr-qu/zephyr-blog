import { describe, expect, it } from "vitest";

import {
  navSection,
  pagePath,
  postPath,
  postsIndexPath,
  tagPath,
  tagsIndexPath,
} from "./paths";

describe("index paths", () => {
  it("returns the posts and tags indexes", () => {
    expect(postsIndexPath()).toBe("/posts/");
    expect(tagsIndexPath()).toBe("/tags/");
  });
});

describe("pagePath", () => {
  it("keeps page 1 on the posts index", () => {
    expect(pagePath(1)).toBe(postsIndexPath());
    expect(pagePath(0)).toBe(postsIndexPath());
  });

  it("builds later pages under /posts/page/N/", () => {
    expect(pagePath(2)).toBe("/posts/page/2/");
    expect(pagePath(12)).toBe("/posts/page/12/");
  });
});

describe("navSection", () => {
  it("marks the home page, including an empty path", () => {
    expect(navSection("/")).toBe("home");
    expect(navSection("")).toBe("home");
  });

  it("marks the posts index and pagination pages with or without a trailing slash", () => {
    expect(navSection("/posts")).toBe("posts");
    expect(navSection("/posts/")).toBe("posts");
    expect(navSection("/posts/page/2")).toBe("posts");
    expect(navSection("/posts/page/2/")).toBe("posts");
  });

  it("leaves an article unmarked", () => {
    expect(navSection("/posts/001-javascript")).toBe("other");
    expect(navSection("/posts/001-javascript/")).toBe("other");
  });

  it("marks the tags index and a tag page with or without a trailing slash", () => {
    expect(navSection("/tags")).toBe("tags");
    expect(navSection("/tags/")).toBe("tags");
    expect(navSection("/tags/astro")).toBe("tags");
    expect(navSection("/tags/astro/")).toBe("tags");
  });
});

describe("postPath", () => {
  it("keeps the trailing slash so it matches /posts/<id>/index.html", () => {
    expect(postPath("untitled")).toBe("/posts/untitled/");
    expect(postPath("06-example")).toBe("/posts/06-example/");
  });
});

describe("tagPath", () => {
  it("encodes the tag before building the URL", () => {
    expect(tagPath("astro")).toBe("/tags/astro/");
    expect(tagPath("a b")).toBe("/tags/a%20b/");
    expect(tagPath("中文")).toBe(`/tags/${encodeURIComponent("中文")}/`);
  });

  it("encodes what would break XML/HTML, instead of escaping downstream", () => {
    expect(tagPath("a&b")).toBe("/tags/a%26b/");
    expect(tagPath("c++")).toBe("/tags/c%2B%2B/");
  });
});
