export type HeadTags = {
  title?: string;
  description?: string;
  noindex?: boolean;
  lang?: string;
  /** ISO 8601 发布时间；仅在 og.type 为 article 时输出 article:published_time。 */
  publishedTime?: string;
  og?: {
    title?: string;
    /** Open Graph 类型，正文页传 "article"，其余默认 "website"。 */
    type?: "website" | "article";
    description?: string;
    image?: string;
    alt?: string;
  };
};
