/**
 * 估算文章阅读时间。
 *
 * 中文按字、英文按词分别计算：早先的实现把全文压掉空白后统一按 200 字/分钟算，
 * 英文文章会被高估好几倍（1000 词的短文约 6000 字符，会显示 30 min read）。
 */

/** 中文/日文/韩文字符（CJK 统一表意文字 + 假名 + 谚文）。 */
const CJK = /[\u3400-\u9fff\u3040-\u30ff\uac00-\ud7af]/g;

/** 各自的阅读速度：中文按字/分钟，英文按词/分钟。 */
const CJK_PER_MIN = 350;
const WORDS_PER_MIN = 200;

export function getReadTime(text?: string): string {
  // 去掉 HTML 标签与 Markdown 记号，但保留空白：英文要按词切分。
  // 正文可能没有 body（Astro 的类型是 string | undefined）：兜底只在这里做一次，
  // 展示组件不用各自记得写 ?? ""。
  const plain = (text ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/[#*_~`[\]()>|]/g, " ");

  const cjkCount = (plain.match(CJK) ?? []).length;
  const wordCount = plain
    .replace(CJK, " ")
    .split(/\s+/)
    .filter((word) => /[A-Za-z0-9]/.test(word)).length;

  const minutes = Math.max(
    1,
    Math.round(cjkCount / CJK_PER_MIN + wordCount / WORDS_PER_MIN),
  );
  return `${minutes} min read`;
}
