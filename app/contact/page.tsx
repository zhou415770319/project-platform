import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, GITHUB_URL, RESUME_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "联系方式",
  description:
    "本站作者的联系方式：邮件、GitHub、个人简历，以及合作与技术交流的说明。",
  alternates: { canonical: "/contact/" },
};

export default function ContactPage() {
  return (
    <div className="container">
      <Link href="/" className="back">
        ← 返回首页
      </Link>
      <article className="prose">
        <h1>联系方式</h1>

        <p>
          对某个项目感兴趣、想讨论技术方案、发现页面内容有错误，或者有合作意向，都欢迎联系。
          邮件是主要通道，通常会在几个工作日内回复。
        </p>

        <dl className="info-list">
          <div>
            <dt>邮箱</dt>
            <dd>
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </dd>
          </div>
          <div>
            <dt>GitHub</dt>
            <dd>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                {GITHUB_URL.replace("https://", "")}
              </a>
            </dd>
          </div>
          <div>
            <dt>个人简历</dt>
            <dd>
              <a href={RESUME_URL} target="_blank" rel="noopener noreferrer">
                {RESUME_URL.replace("https://", "")}
              </a>
            </dd>
          </div>
        </dl>

        <h2>可以聊什么</h2>
        <ul>
          <li>项目实现细节、技术选型的取舍与踩坑经验；</li>
          <li>静态站点、低运维方案、飞书多维表格 / Coze / 影刀 RPA 这类轻量工具链的落地；</li>
          <li>内容纠错、版权或隐私相关的处理请求。</li>
        </ul>

        <p className="muted">
          为避免垃圾邮件，邮件标题建议写明来意（例如“关于童趣乐园项目的提问”），正文说明你的场景与问题，
          这样更容易得到有针对性的回复。
        </p>

        <p>
          也可以先看 <Link href="/about/">关于我</Link> 与{" "}
          <Link href="/privacy/">隐私政策</Link>。
        </p>
      </article>
    </div>
  );
}
