import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ContentBlocks from "@/components/ContentBlocks";
import { readingMinutes } from "@/lib/markdown";
import { getNote, getNotes } from "@/lib/notes-server";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getNotes().map((n) => ({ slug: n.slug }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const n = getNote(params.slug);
  if (!n) {
    return { title: "文章不存在", robots: { index: false, follow: false } };
  }
  return {
    title: n.title,
    description: n.summary,
    alternates: { canonical: `/notes/${n.slug}/` },
    keywords: n.tags,
    openGraph: {
      type: "article",
      title: n.title,
      description: n.summary,
      url: `${SITE_URL}/notes/${n.slug}/`,
      siteName: SITE_NAME,
      publishedTime: n.date,
      tags: n.tags,
    },
    twitter: {
      card: "summary",
      title: n.title,
      description: n.summary,
    },
  };
}

export default function NotePage({ params }: { params: { slug: string } }) {
  const n = getNote(params.slug);
  if (!n) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: n.title,
    description: n.summary,
    datePublished: n.date,
    dateModified: n.date,
    inLanguage: "zh-CN",
    keywords: n.tags.join(", "),
    mainEntityOfPage: `${SITE_URL}/notes/${n.slug}/`,
    author: { "@type": "Person", name: SITE_NAME, url: SITE_URL },
  };

  return (
    <div className="container">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link href="/notes/" className="back">
        ← 返回文章列表
      </Link>

      <article className="prose">
        <h1>{n.title}</h1>
        <p className="muted">
          <time dateTime={n.date}>{n.date}</time>
          {" · "}
          {n.tags.join(" / ")}
          {" · 约 "}
          {readingMinutes(n.body)}
          {" 分钟"}
        </p>
        <ContentBlocks blocks={n.blocks} />
      </article>

      <div className="note-foot">
        <Link href="/notes/">← 更多技术文章</Link>
        <Link href="/">看看项目 →</Link>
      </div>
    </div>
  );
}
