/**
 * 统一按 UTC 输出 `YYYY-MM-DD`。
 *
 * 文章日期是 date-only（如 `2026-08-01`，会被解析成 UTC 午夜）。用本地时区
 * 取值时，构建机时区一变显示日期就会差一天；`dd/mm/yyyy` 对英文读者也有歧义。
 */
export default function formatDate(date: Date) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
