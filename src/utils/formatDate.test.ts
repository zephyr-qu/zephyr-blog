import { describe, expect, it } from "vitest";

import formatDate from "./formatDate";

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
