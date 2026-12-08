import { describe, expect, it } from "vitest";

import formatDate from "../src/utils/formatDate";
import { getReadTime } from "../src/utils/readTime";

describe("formatDate", () => {
  it("按 UTC 取值，构建机时区不影响显示", () => {
    // 同一时刻在不同时区会落在不同日期：只有取 UTC 才稳定
    expect(formatDate(new Date("2026-08-01T23:30:00-05:00"))).toBe(
      "2026-08-02",
    );
    expect(formatDate(new Date("2026-08-01T00:30:00+09:00"))).toBe(
      "2026-07-31",
    );
  });

  it("月日补零成 YYYY-MM-DD", () => {
    expect(formatDate(new Date(Date.UTC(2026, 0, 5)))).toBe("2026-01-05");
    expect(formatDate(new Date("2026-12-31"))).toBe("2026-12-31");
  });
});

describe("getReadTime", () => {
  it("英文按词算，不再把字符数当字数", () => {
    const words = Array.from({ length: 1000 }, () => "word").join(" ");
    // 旧实现按 200 字符/分钟算，1000 词会显示 25 min 以上
    expect(getReadTime(words)).toBe("5 min read");
  });

  it("中文按字算", () => {
    expect(getReadTime("字".repeat(700))).toBe("2 min read");
  });

  it("中英混排分别计时再相加，且至少 1 分钟", () => {
    expect(
      getReadTime("字".repeat(350) + " " + Array(200).fill("word").join(" ")),
    ).toBe("2 min read");
    expect(getReadTime("")).toBe("1 min read");
    // 正文可能没有 body：兜底只在 getReadTime 里做一次
    expect(getReadTime(undefined)).toBe("1 min read");
    expect(getReadTime("短句")).toBe("1 min read");
  });

  it("先剥掉 HTML 标签与 Markdown 记号", () => {
    expect(getReadTime("<p>hello</p>")).toBe("1 min read");
    expect(getReadTime("## 标题\n\n**加粗**文本")).toBe("1 min read");
  });
});
