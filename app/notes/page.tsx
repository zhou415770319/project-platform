import type { Metadata } from "next";
import Link from "next/link";
import { readingMinutes } from "@/lib/markdown";
import { getNotes } from "@/lib/notes-server";

export const metadata: Metadata = {
  title: "技术文章",
  description:
    "关于 Next.js 静态站点、飞书多维表格存储、大模型 BYOK 接入、RPA 自动化、模板化游戏生成、插件化架构与量子计算的实践笔记。",
  alternates: { canonical: "/notes/" },
};

export default function NotesPage() {
  const notes = getNotes();

  return (
    <div className="container">
      <section className="hero">
        <h1>技术文章</h1>
        <p>
          把项目里踩过的坑和做过的取舍写下来：每一篇都对应一个真实项目中的具体问题，不是泛泛而谈的概念介绍。
        </p>
      </section>

      <div className="section-title">
        <span>全部文章</span>
        <span className="note">{notes.length} 篇</span>
      </div>

      <div className="note-list">
        {notes.map((n) => (
          <Link key={n.slug} href={`/notes/${n.slug}/`} className="note-item">
            <div className="note-item-head">
              <h2>{n.title}</h2>
              <time dateTime={n.date}>{n.date}</time>
            </div>
            <p>{n.summary}</p>
            <div className="note-tags">
              {n.tags.map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
              <span className="tag">约 {readingMinutes(n.body)} 分钟</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
