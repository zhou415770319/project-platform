/** 长文内容块：由 Markdown 解析得到，渲染时不依赖 Markdown 解析器 */
export type ContentBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "code"; text: string }
  | { type: "quote"; text: string };

/** 文章数据源记录（后台编辑、导出的就是这一层） */
export interface NoteSource {
  slug: string;
  title: string;
  /** ISO 日期，用于展示与 sitemap lastmod */
  date: string;
  summary: string;
  tags?: string[];
  /** 是否在站内展示（默认 true；false 则不出现在列表/首页/sitemap，也不生成页面） */
  show?: boolean;
  /** 正文（Markdown：## 小标题、- 列表、1. 有序、``` 代码、> 引用） */
  body: string;
}

/** 技术文章（已解析好内容块，供页面渲染） */
export interface Note extends Required<Pick<NoteSource, "slug" | "title" | "date" | "summary" | "body">> {
  tags: string[];
  show: boolean;
  blocks: ContentBlock[];
}
