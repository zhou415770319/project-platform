import type { ContentBlock } from "@/types/content";

/**
 * 极简 Markdown 解析：只支持文章里用得到的语法，避免引入解析器依赖。
 * 支持：## / ### 小标题、- 无序列表、1. 有序列表、``` 代码块、> 引用、空行分段。
 * 行内不解析任何语法（不做加粗/链接转换），保持原始文字，渲染端按纯文本输出。
 */
export function parseMarkdown(md: string): ContentBlock[] {
  const lines = (md ?? "").replace(/\r\n/g, "\n").split("\n");
  const blocks: ContentBlock[] = [];
  let para: string[] = [];

  const flushPara = () => {
    if (para.length) {
      blocks.push({ type: "p", text: para.join(" ") });
      para = [];
    }
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const t = line.trim();

    // 空行：结束当前段落
    if (t === "") {
      flushPara();
      i++;
      continue;
    }

    // 代码块
    if (t.startsWith("```")) {
      flushPara();
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        buf.push(lines[i]);
        i++;
      }
      i++; // 跳过结束的 ```
      blocks.push({ type: "code", text: buf.join("\n") });
      continue;
    }

    // 小标题
    const h3 = /^###\s+(.*)$/.exec(t);
    if (h3) {
      flushPara();
      blocks.push({ type: "h3", text: h3[1] });
      i++;
      continue;
    }
    const h2 = /^##\s+(.*)$/.exec(t);
    if (h2) {
      flushPara();
      blocks.push({ type: "h2", text: h2[1] });
      i++;
      continue;
    }
    const h1 = /^#\s+(.*)$/.exec(t);
    if (h1) {
      flushPara();
      blocks.push({ type: "h2", text: h1[1] });
      i++;
      continue;
    }

    // 引用
    if (/^>\s?/.test(t)) {
      flushPara();
      const buf: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
        buf.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push({ type: "quote", text: buf.join(" ") });
      continue;
    }

    // 无序列表
    if (/^[-*]\s+/.test(t)) {
      flushPara();
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    // 有序列表
    if (/^\d+\.\s+/.test(t)) {
      flushPara();
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    // 普通段落（连续行合并为一段）
    para.push(t);
    i++;
  }

  flushPara();
  return blocks;
}

/** 粗算阅读时长（中文按 400 字/分钟），用于列表页展示 */
export function readingMinutes(md: string): number {
  const chars = (md ?? "").replace(/\s/g, "").length;
  return Math.max(1, Math.round(chars / 400));
}
