import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ContentBlocks from "@/components/ContentBlocks";
import ProjectGallery from "@/components/ProjectGallery";
import { CASE_STUDIES } from "@/data/case-studies";
import { getPublicProjects } from "@/lib/projects-server";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import {
  STATUS_BADGE,
  STATUS_LABEL,
  type Project,
} from "@/types/project";

/** 构建期生成每个公开项目一个静态页面：/projects/<id>/ */
export const dynamicParams = false;

export function generateStaticParams() {
  return getPublicProjects().map((p) => ({ id: p.id }));
}

function findProject(id: string): Project | undefined {
  return getPublicProjects().find((p) => p.id === id);
}

export function generateMetadata({
  params,
}: {
  params: { id: string };
}): Metadata {
  const p = findProject(params.id);
  if (!p) {
    return { title: "项目不存在", robots: { index: false, follow: false } };
  }
  const title = p.name;
  const description = p.shortDesc;
  return {
    title,
    description,
    alternates: { canonical: `/projects/${p.id}/` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `${SITE_URL}/projects/${p.id}/`,
      siteName: SITE_NAME,
      images: p.cover ? [{ url: p.cover }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: p.cover ? [p.cover] : undefined,
    },
  };
}

export default function ProjectPage({ params }: { params: { id: string } }) {
  const p = findProject(params.id);
  if (!p) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: p.name,
    description: p.description,
    applicationCategory: "DeveloperApplication",
    operatingSystem: p.devTool ? `${p.devTool} / Web` : "Web",
    url: `${SITE_URL}/projects/${p.id}/`,
    image: p.cover ? `${SITE_URL}${p.cover}` : undefined,
    datePublished: p.createdAt?.slice(0, 10),
    dateModified: p.updatedAt?.slice(0, 10),
    offers: { "@type": "Offer", price: "0", priceCurrency: "CNY" },
  };

  return (
    <div className="container">
      <script
        type="application/ld+json"
        // 结构化数据，帮助搜索引擎理解页面主体
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link href="/" className="back">
        ← 返回全部项目
      </Link>

      <article className="detail">
        <header className="detail-head">
          <div className="detail-title-row">
            <h1>{p.name}</h1>
            <span className={STATUS_BADGE[p.status]}>{STATUS_LABEL[p.status]}</span>
            {typeof p.completion === "number" && (
              <span className="badge badge-completion">完成度 {p.completion}%</span>
            )}
          </div>
          <p style={{ color: "var(--text-dim)", margin: 0, fontSize: 14 }}>
            更新于 {new Date(p.updatedAt).toLocaleDateString("zh-CN")}
            {p.createdAt && ` · 创建于 ${new Date(p.createdAt).toLocaleDateString("zh-CN")}`}
          </p>
        </header>

        <ProjectGallery cover={p.cover} name={p.name} screenshots={p.screenshots} />

        <div className="detail-desc">{p.description}</div>

        {CASE_STUDIES[p.id] && (
          <section className="case-study">
            <h2>开发复盘</h2>
            <p className="case-lead">{CASE_STUDIES[p.id].summary}</p>
            <div className="prose">
              <ContentBlocks blocks={CASE_STUDIES[p.id].blocks} />
            </div>
          </section>
        )}

        <div className="link-block">
          <h3>项目信息</h3>
          <dl className="info-list">
            <div>
              <dt>当前进度</dt>
              <dd>{STATUS_LABEL[p.status]}</dd>
            </div>
            {typeof p.completion === "number" && (
              <div>
                <dt>完成度</dt>
                <dd>{p.completion}%</dd>
              </div>
            )}
            {p.devTool && (
              <div>
                <dt>开发工具</dt>
                <dd>{p.devTool}</dd>
              </div>
            )}
            <div>
              <dt>最近更新</dt>
              <dd>{new Date(p.updatedAt).toLocaleDateString("zh-CN")}</dd>
            </div>
          </dl>
        </div>

        {p.showLinks !== false && p.links && p.links.length > 0 && (
          <div className="link-block">
            <h3>配套平台链路</h3>
            <div className="links">
              {p.links.map((l, i) =>
                l.show === false ? null : (
                  <div className="link-item" key={i}>
                    <span className="label">{l.platform}</span>
                    <div className="link-main">
                      <a href={l.url} target="_blank" rel="noopener noreferrer">
                        {l.title || l.url}
                      </a>
                      {l.desc && <span className="link-desc">{l.desc}</span>}
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        )}

        {p.nextPlan && p.showNextPlan !== false && (
          <div className="link-block">
            <h3>后续计划</h3>
            <p style={{ fontSize: 15, color: "#cdd4df" }}>{p.nextPlan}</p>
          </div>
        )}
      </article>
    </div>
  );
}
