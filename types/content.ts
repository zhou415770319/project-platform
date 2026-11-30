/** 长文内容块：用结构化数据存储，渲染时不依赖 Markdown 解析器 */
export type ContentBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "code"; text: string }
  | { type: "quote"; text: string };

/** 技术文章 */
export interface Note {
  slug: string;
  title: string;
  /** ISO 日期，用于展示与 sitemap lastmod */
  date: string;
  summary: string;
  tags: string[];
  blocks: ContentBlock[];
}
