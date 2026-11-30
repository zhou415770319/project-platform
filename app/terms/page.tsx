import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "使用条款与免责声明",
  description:
    "本站内容的使用条款：内容版权、允许的引用方式、项目信息时效性说明，以及第三方链接与广告的免责声明。",
  alternates: { canonical: "/terms/" },
};

const UPDATED = "2026-11-30";

export default function TermsPage() {
  return (
    <div className="container">
      <Link href="/" className="back">
        ← 返回首页
      </Link>
      <article className="prose">
        <h1>使用条款与免责声明</h1>
        <p className="muted">最后更新：{UPDATED}</p>

        <h2>1. 内容性质</h2>
        <p>
          本站展示的是作者个人项目的介绍、开发记录与截图，属于技术分享性质的内容。
          项目当前处于“立项 / 功能开发 / MVP / 完整版”某一阶段，相关描述反映的是记录当时的状态，
          不代表后续一定按此实现，也不构成任何形式的服务承诺或商业要约。
        </p>

        <h2>2. 版权与引用</h2>
        <ul>
          <li>站内文字、截图与页面设计归作者所有，未经许可不得整站镜像、批量采集或用于商业再发布。</li>
          <li>
            欢迎在注明来源（本站链接）的前提下引用单段内容用于技术讨论、教学或评测；
            引用时请勿改动原意、不要移除署名。
          </li>
          <li>
            项目中开源的部分以对应仓库的 LICENSE 为准，本站页面说明不改变该许可证的效力。
          </li>
        </ul>

        <h2>3. 第三方链接与广告</h2>
        <p>
          本站含有指向 GitHub、微信公众号、知乎、小红书等第三方站点的链接，也可能展示由 Google
          等第三方提供的广告。第三方内容由其自行提供与维护，本站不对其准确性、合法性、可用性负责，
          访问第三方站点产生的风险由访问者自行承担。
        </p>

        <h2>4. 免责</h2>
        <p>
          本站尽力保证内容的准确性，但不对因使用本站内容（包括照搬技术方案、依赖页面描述做决策）
          造成的任何直接或间接损失承担责任。技术实现请结合你自身环境验证。
        </p>

        <h2>5. 条款更新</h2>
        <p>
          本站可能不定期调整本条款，更新后以本页日期为准。继续使用本站即视为接受更新后的条款。
        </p>

        <h2>6. 联系</h2>
        <p>
          对内容有异议（包括认为某处引用不当、涉及你的权益），请邮件联系{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>，我们会尽快核实处理。
        </p>
      </article>
    </div>
  );
}
