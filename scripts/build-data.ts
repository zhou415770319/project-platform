/**
 * 生成数据文件：把本地数据源拆成运行时 JSON
 *  1. data/projects.raw.json → public/projects.public.json（MVP/完整版）
 *                            → public/projects.private.json（立项/功能开发，仅登录可见）
 *  2. data/notes.raw.json    → public/notes.json（全部文章，后台管理用）
 *  3. 生成 public/sitemap.xml（只含可公开访问的页面）
 *
 * 用法：npm run build-data
 * 每次在后台改完数据导出后重跑本脚本，再提交 public 产物并推送。
 */
import fs from "node:fs";
import path from "node:path";
import { isPublicStatus, type Project } from "../types/project";
import type { NoteSource } from "../types/content";
import { SITE_URL } from "../lib/site";

const root = process.cwd();
const projectRawPath = path.join(root, "data", "projects.raw.json");
const notesRawPath = path.join(root, "data", "notes.raw.json");
const publicOut = path.join(root, "public", "projects.public.json");
const privateOut = path.join(root, "public", "projects.private.json");
const notesOut = path.join(root, "public", "notes.json");
const sitemapOut = path.join(root, "public", "sitemap.xml");

function readJson<T>(file: string): T | null {
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, "utf-8")) as T;
  } catch {
    console.warn(`⚠ 解析失败：${file}`);
    return null;
  }
}

fs.mkdirSync(path.join(root, "public"), { recursive: true });

/* ---------- 项目 ---------- */
// data/projects.raw.json 不入库（本地数据源）。CI 上没有该文件时，直接沿用已提交的 public 产物。
let pub: Project[] = [];
let priv: Project[] = [];

if (fs.existsSync(projectRawPath)) {
  const all = readJson<Project[]>(projectRawPath);
  if (!Array.isArray(all)) {
    console.error("❌ data/projects.raw.json 必须是项目数组。");
    process.exit(1);
  }
  pub = all.filter((p) => isPublicStatus(p.status));
  priv = all.filter((p) => !isPublicStatus(p.status));
  fs.writeFileSync(publicOut, JSON.stringify(pub, null, 2), "utf-8");
  fs.writeFileSync(privateOut, JSON.stringify(priv, null, 2), "utf-8");
} else {
  pub = readJson<Project[]>(publicOut) ?? [];
  priv = readJson<Project[]>(privateOut) ?? [];
  console.warn("⚠ 未找到 data/projects.raw.json（CI 正常现象），沿用已提交的 public/projects.*.json。");
}

/* ---------- 文章 ---------- */
let notes: NoteSource[] = [];
if (fs.existsSync(notesRawPath)) {
  const parsed = readJson<NoteSource[]>(notesRawPath);
  if (Array.isArray(parsed)) notes = parsed;
} else {
  console.warn(`⚠ 未找到 ${notesRawPath}，本次不生成文章数据与文章 sitemap。`);
}
const validNotes = notes.filter((n) => n && typeof n.slug === "string" && n.slug.trim());
const shownNotes = validNotes.filter((n) => n.show !== false);
fs.writeFileSync(notesOut, JSON.stringify(validNotes, null, 2), "utf-8");

/* ---------- 生成 sitemap.xml（只含可公开访问的页面） ---------- */
const today = new Date().toISOString().slice(0, 10);
const staticPages: { loc: string; lastmod: string; priority: string }[] = [
  { loc: "/", lastmod: today, priority: "1.0" },
  { loc: "/notes/", lastmod: today, priority: "0.8" },
  { loc: "/about/", lastmod: today, priority: "0.7" },
  { loc: "/contact/", lastmod: today, priority: "0.6" },
  { loc: "/privacy/", lastmod: today, priority: "0.4" },
  { loc: "/terms/", lastmod: today, priority: "0.4" },
];
const projectPages = pub.map((p) => ({
  loc: `/projects/${p.id}/`,
  lastmod: (p.updatedAt || today).slice(0, 10),
  priority: "0.8",
}));
const notePages = shownNotes.map((n) => ({
  loc: `/notes/${n.slug}/`,
  lastmod: n.date,
  priority: "0.7",
}));
const entries = [...staticPages, ...projectPages, ...notePages];

const xml =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  entries
    .map(
      (e) =>
        `  <url>\n` +
        `    <loc>${SITE_URL}${e.loc}</loc>\n` +
        `    <lastmod>${e.lastmod}</lastmod>\n` +
        `    <changefreq>weekly</changefreq>\n` +
        `    <priority>${e.priority}</priority>\n` +
        `  </url>\n`
    )
    .join("") +
  `</urlset>\n`;

fs.writeFileSync(sitemapOut, xml, "utf-8");

console.log(`✅ 已生成`);
console.log(`   公开展示 ${pub.length} 个 → ${publicOut}`);
console.log(`   登录可见 ${priv.length} 个 → ${privateOut}`);
console.log(`   文章 ${validNotes.length} 篇（展示 ${shownNotes.length} 篇）→ ${notesOut}`);
console.log(`   sitemap ${entries.length} 条 URL → ${sitemapOut}`);
console.log(`   提交这些文件到 git 并推送，EdgeOne 会自动重新部署。`);
