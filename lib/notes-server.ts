import fs from "node:fs";
import path from "node:path";
import { parseMarkdown } from "@/lib/markdown";
import type { Note, NoteSource } from "@/types/content";

/**
 * 构建期读取文章数据源 data/notes.raw.json。
 * 与项目数据走同一套思路：后台导出 JSON → 覆盖数据源 → build-data → build，
 * 因此页面只在构建时读文件，运行时没有服务端依赖。
 */
const FILE = path.join(process.cwd(), "data", "notes.raw.json");
// 数据源缺失时的兜底：读取构建已生成的 public/notes.json
const FALLBACK = path.join(process.cwd(), "public", "notes.json");

function readSources(): NoteSource[] {
  const file = fs.existsSync(FILE) ? FILE : FALLBACK;
  if (!fs.existsSync(file)) return [];
  const raw = fs.readFileSync(file, "utf8");
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? (parsed as NoteSource[]) : [];
}

function toNote(src: NoteSource): Note {
  return {
    ...src,
    tags: src.tags ?? [],
    show: src.show !== false,
    body: src.body ?? "",
    blocks: parseMarkdown(src.body ?? ""),
  };
}

/** 全部文章（含未展示的草稿），给后台与脚本用 */
export function getAllNotes(): Note[] {
  return readSources()
    .filter((n) => n && typeof n.slug === "string" && n.slug.trim() !== "")
    .map(toNote);
}

/** 站内展示的文章（按日期倒序） */
export function getNotes(): Note[] {
  return getAllNotes()
    .filter((n) => n.show)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getNote(slug: string): Note | undefined {
  return getNotes().find((n) => n.slug === slug);
}
