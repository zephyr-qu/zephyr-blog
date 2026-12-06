import { describe, expect, it } from "vitest";

import { POST_STATUSES, isPostVisible } from "../src/utils/post-status";

const post = (status: string, publishedAt: string) => ({
  data: {
    status: status as (typeof POST_STATUSES)[number],
    publishedAt: new Date(publishedAt),
  },
});

describe("isPostVisible", () => {
  const now = new Date("2026-06-01T00:00:00Z");

  it("published 且已到发布时间才可见", () => {
    expect(isPostVisible(post("published", "2026-05-31T00:00:00Z"), now)).toBe(
      true,
    );
  });

  it("draft 一律不可见，哪怕发布时间早于现在", () => {
    expect(isPostVisible(post("draft", "2020-01-01T00:00:00Z"), now)).toBe(
      false,
    );
  });

  it("published 但发布时间在未来按定时发布处理：构建时不上线", () => {
    expect(isPostVisible(post("published", "2026-06-02T00:00:00Z"), now)).toBe(
      false,
    );
  });

  it("发布时间正好等于现在算已发布（边界取闭区间）", () => {
    expect(isPostVisible(post("published", "2026-06-01T00:00:00Z"), now)).toBe(
      true,
    );
  });

  it("条目只有 draft / published 两态，没有第三个值可以漏判", () => {
    expect(POST_STATUSES).toEqual(["draft", "published"]);
  });
});
