import { describe, expect, it, vi } from "vitest";

vi.mock("astro:content", () => ({
  getCollection: vi.fn(),
}));

import { SITE_LANG } from "../data/config";
import {
  collectTagCounts,
  getRelatedPosts,
  lastModified,
  postsByTag,
  primaryLang,
} from "./posts";

type Row = { id: string; data: { tags?: string[] } };

function row(id: string, tags?: string[]): Row {
  return { id, data: { tags } };
}

describe("lastModified", () => {
  const published = new Date("2024-01-01T00:00:00.000Z");
  const updated = new Date("2024-06-01T00:00:00.000Z");

  it("prefers updatedAt", () => {
    expect(
      lastModified({ data: { publishedAt: published, updatedAt: updated } }),
    ).toBe(updated);
  });

  it("falls back to publishedAt when updatedAt is missing", () => {
    expect(lastModified({ data: { publishedAt: published } })).toBe(published);
  });
});

describe("primaryLang", () => {
  function lang(id: string, value: string) {
    return { id, data: { lang: value } };
  }

  it("returns the language that appears most", () => {
    expect(
      primaryLang([lang("a", "zh-CN"), lang("b", "zh-CN"), lang("c", "en")]),
    ).toBe("zh-CN");
  });

  it("prefers the site language over alphabetical order when counts tie", () => {
    expect(primaryLang([lang("a", "aa"), lang("b", SITE_LANG)])).toBe(
      SITE_LANG,
    );
  });

  it("breaks a tie that does not include the site language by code", () => {
    expect(primaryLang([lang("a", "ja"), lang("b", "de")])).toBe("de");
  });

  it("falls back to the site language when there are no posts", () => {
    expect(primaryLang([])).toBe(SITE_LANG);
  });
});

describe("getRelatedPosts", () => {
  const posts = [
    row("a", ["x"]),
    row("b", ["x", "y"]),
    row("c", ["y"]),
    row("d", ["x"]),
    row("g", ["x", "y"]),
    row("e", ["z"]),
    row("f", ["x"]),
  ];

  it("keeps input order, drops self, and stops at 3 even when a later post shares more tags", () => {
    expect(getRelatedPosts(posts, posts[1]).map((post) => post.id)).toEqual([
      "a",
      "c",
      "d",
    ]);
  });

  it("respects an explicit limit", () => {
    expect(getRelatedPosts(posts, posts[1], 1).map((post) => post.id)).toEqual([
      "a",
    ]);
  });

  it("returns nothing when the current post has no tags", () => {
    expect(getRelatedPosts([row("a"), row("b", ["x"])], row("a"))).toEqual([]);
  });

  it("returns nothing when no other post shares a tag", () => {
    expect(
      getRelatedPosts([row("a", ["x"]), row("b", ["y"])], row("a")),
    ).toEqual([]);
  });
});

describe("postsByTag", () => {
  const posts = [
    row("a", ["alpha", "beta"]),
    row("b"),
    row("c", ["beta"]),
    row("d", ["alpha"]),
  ];

  it("keeps input order and skips posts with no tags", () => {
    expect(postsByTag(posts, "alpha").map((post) => post.id)).toEqual([
      "a",
      "d",
    ]);
    expect(postsByTag(posts, "beta").map((post) => post.id)).toEqual([
      "a",
      "c",
    ]);
  });

  it("returns nothing for an unknown tag", () => {
    expect(postsByTag(posts, "missing")).toEqual([]);
  });
});

describe("collectTagCounts", () => {
  it("counts each tag occurrence and sorts by count, then name", () => {
    expect(
      collectTagCounts([
        row("a", ["gamma", "alpha"]),
        row("b", ["gamma"]),
        row("c", ["beta"]),
        row("d"),
        row("e", ["alpha", "alpha"]),
      ]),
    ).toEqual([
      { name: "alpha", count: 3 },
      { name: "gamma", count: 2 },
      { name: "beta", count: 1 },
    ]);
  });

  it("sorts equal counts by name", () => {
    expect(collectTagCounts([row("a", ["beta"]), row("b", ["alpha"])])).toEqual(
      [
        { name: "alpha", count: 1 },
        { name: "beta", count: 1 },
      ],
    );
  });

  it("returns an empty list when there are no posts", () => {
    expect(collectTagCounts([])).toEqual([]);
  });
});
