import type { Metadata } from "next";
import Link from "next/link";
import { GITHUB_URL, RESUME_URL, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "关于我",
  description:
    "介绍本站的定位、收录内容与更新方式，以及作者的技术方向：前端开发为主，兼做 Node 后端、自动化流程与小游戏开发。",
  alternates: { canonical: "/about/" },
};

export default function AboutPage() {
  return (
    <div className="container">
      <Link href="/" className="back">
        ← 返回首页
      </Link>
      <article className="prose">
        <h1>关于我</h1>

        <p>
          我是一名前端开发工程师，日常工作以 Web 前端为主，同时会做 Node
          后端、自动化脚本和小游戏。这个站不是为了堆一堆截图，而是想把每个项目“为什么做、怎么做的、卡在哪里、后来怎么解决的”记录下来——
          对自己是复盘，对别人是可复用的经验。
        </p>

        <h2>这个站收录什么</h2>
        <p>
          <strong>{SITE_NAME}</strong> 收录我已完成和正在进行的个人项目。每个项目详情页固定包含：
          项目背景与目标、技术选型与架构说明、界面截图、当前进度与完成度、开发工具、可访问的源码 / 文档链接、后续计划。
          项目按“立项 → 功能开发 → MVP 版 → 完整版”四档管理，只有进入 MVP
          及之后的项目才会公开展示。
        </p>

        <h2>技术与工具</h2>
        <ul>
          <li><strong>前端</strong>：Vue、React、Next.js、uni-app，注重静态导出与低运维成本的方案。</li>
          <li><strong>后端与数据</strong>：Node.js、NestJS，习惯用飞书多维表格这类“零服务器”方案承载小体量数据。</li>
          <li><strong>AI 与自动化</strong>：Coze 工作流、大模型 API（BYOK 自带密钥接入）、影刀 RPA 流程编排。</li>
          <li><strong>其他</strong>：Unity 小游戏、鸿蒙应用开发，按项目需要选用。</li>
        </ul>

        <h2>站点怎么做的</h2>
        <p>
          本站是纯静态站点：Next.js 以 <code>output: "export"</code> 导出为 HTML
          与 JSON，托管在腾讯 EdgeOne，源码在 GitHub；项目数据以 JSON
          随站点发布，页面不依赖数据库或后端接口。这样做的代价是内容更新需要重新构建发布，
          好处是访问快、几乎零运维、也不会因为服务故障打不开。
        </p>

        <h2>更新节奏</h2>
        <p>
          项目有新进展或补充了复盘内容时更新对应页面；新项目在完成 MVP
          后加入公开列表。页面上每个项目都标注了“最近更新”时间，可以直接看出内容的新旧。
        </p>

        <h2>联系</h2>
        <p>
          技术交流、合作或反馈都可以邮件联系，也可以看我的{" "}
          <a href={RESUME_URL} target="_blank" rel="noopener noreferrer">个人简历</a>
          ，或者在{" "}
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub</a>{" "}
          上看源码。<Link href="/contact/">联系方式</Link>。
        </p>
      </article>
    </div>
  );
}
