import type { Metadata } from "next";
import Link from "next/link";
import PrivateProjects from "@/components/PrivateProjects";
import ProjectCard from "@/components/ProjectCard";
import { NOTES } from "@/data/notes";
import { getPublicProjects, sortProjects } from "@/lib/projects-server";
import { CONTACT_EMAIL, RESUME_URL, SITE_DESC, SITE_NAME, SITE_URL } from "@/lib/site";
import { STATUS_LABEL } from "@/types/project";

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME}｜个人项目与技术实践` },
  description: SITE_DESC,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    title: `${SITE_NAME}｜个人项目与技术实践`,
    description: SITE_DESC,
    url: SITE_URL,
    siteName: SITE_NAME,
  },
};

export default function HomePage() {
  const projects = sortProjects(getPublicProjects());
  const latestNotes = [...NOTES].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    description: SITE_DESC,
    url: SITE_URL,
    inLanguage: "zh-CN",
  };

  return (
    <div className="container">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="hero">
        <h1>{SITE_NAME}</h1>
        <p>
          这里长期记录我做过、正在做的个人项目：每个项目都会写清它的背景与目标、技术选型的原因、开发过程中遇到的问题和解决方式、当前进度与后续计划，并附上可查看的界面截图与源码/文档链接。
        </p>
        <p className="hero-sub">
          目前收录 {projects.length} 个已完成的公开项目，涵盖个人效率工具、儿童教育与游戏化学习等方向；开发中的项目在完成 MVP
          之前不对外展示。
        </p>
      </section>

      <div className="section-title">
        <span>公开项目</span>
        <span className="note">{projects.length} 个</span>
      </div>

      {projects.length === 0 ? (
        <div className="empty">暂时还没有公开项目。</div>
      ) : (
        <div className="grid">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      )}

      <PrivateProjects />

      {latestNotes.length > 0 && (
        <>
          <div className="section-title">
            <span>技术文章</span>
            <Link href="/notes/" className="note-more">
              全部 {NOTES.length} 篇 →
            </Link>
          </div>
          <div className="note-list">
            {latestNotes.map((n) => (
              <Link key={n.slug} href={`/notes/${n.slug}/`} className="note-item">
                <div className="note-item-head">
                  <h2>{n.title}</h2>
                  <time dateTime={n.date}>{n.date}</time>
                </div>
                <p>{n.summary}</p>
              </Link>
            ))}
          </div>
        </>
      )}

      <section className="home-about">
        <h2>关于这个站</h2>
        <p>
          这是一个纯静态的个人项目展示站，用 Next.js
          导出为静态文件后托管在腾讯 EdgeOne，源码放在 GitHub。项目数据以 JSON
          形式随站点发布，页面不依赖任何后端服务，也没有数据库，因此打开速度快、维护成本低。
        </p>
        <p>
          站内的项目按进度分为
          “{STATUS_LABEL.INIT} / {STATUS_LABEL.DEV} / {STATUS_LABEL.MVP} /{" "}
          {STATUS_LABEL.FULL_RELEASE}” 四档，只有到达 MVP
          及之后的项目才会公开；每个项目详情页都包含进度、完成度、开发工具、截图与相关链接。
        </p>
        <p>
          更多背景可以看 <Link href="/about/">关于我</Link>，隐私与 Cookie
          说明见 <Link href="/privacy/">隐私政策</Link>，也可以直接{" "}
          <Link href="/contact/">联系我</Link> 或访问{" "}
          <a href={RESUME_URL} target="_blank" rel="noopener noreferrer">
            个人简历
          </a>
          ，邮件：{CONTACT_EMAIL}。
        </p>
      </section>
    </div>
  );
}
