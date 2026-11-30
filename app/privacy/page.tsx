import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "隐私政策",
  description:
    "本站的隐私政策：说明站点如何处理访问数据、Cookie 的使用方式，以及 Google 等第三方广告供应商的 Cookie 与个性化广告退出方式。",
  alternates: { canonical: "/privacy/" },
};

const UPDATED = "2026-11-30";

export default function PrivacyPage() {
  return (
    <div className="container">
      <Link href="/" className="back">
        ← 返回首页
      </Link>
      <article className="prose">
        <h1>隐私政策</h1>
        <p className="muted">最后更新：{UPDATED}</p>

        <p>
          本页说明 <strong>www.feiyumdm.cn</strong>（下称“本站”）如何处理访问者的信息。
          本站是一个个人项目展示站点，不做账号注册、不收集你的个人信息，主要通过 Cookie
          与第三方广告服务（Google AdSense）产生必要的技术性数据。
        </p>

        <h2>1. 本站自身收集的信息</h2>
        <ul>
          <li>
            <strong>不收集个人身份信息。</strong>本站没有注册、登录（面向公众的部分）、评论或表单提交功能，
            不会要求你填写姓名、手机号、身份证号等信息。
          </li>
          <li>
            <strong>本地存储。</strong>站点的管理员登录状态保存在你自己浏览器的 localStorage 中，
            仅用于识别“是否为本机管理员”，不会上传到任何服务器。
          </li>
          <li>
            <strong>服务器日志。</strong>站点由云服务商（腾讯 EdgeOne）提供静态托管，
            其可能按行业惯例记录访问 IP、User-Agent、请求时间等基础日志，用于安全防护与流量统计，
            本站不主动读取或利用这些日志识别个人。
          </li>
          <li>
            <strong>不接入第三方统计。</strong>本站当前未接入访问统计或用户画像类工具。
          </li>
        </ul>

        <h2>2. Cookie 与第三方广告（Google AdSense）</h2>
        <p>
          本站可能使用 Google AdSense 展示广告。根据 Google 的政策要求，特此说明：
        </p>
        <ul>
          <li>
            第三方供应商（包括 Google）会使用 Cookie 在本站投放广告，并根据你此前访问本站及其他网站的记录投放广告。
          </li>
          <li>
            Google 使用广告 Cookie（包括 DoubleClick DART Cookie），使其及其合作伙伴能够基于你对本站和/或互联网上其他网站的访问投放广告。
          </li>
          <li>
            你可以访问{" "}
            <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">
              Google 广告设置
            </a>{" "}
            停用个性化广告；也可以访问{" "}
            <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">
              www.aboutads.info
            </a>{" "}
            停用第三方供应商的 Cookie。停用后你仍会看到广告，但广告与你的兴趣相关性会降低。
          </li>
          <li>
            Google 如何在其合作伙伴网站中使用数据，详见{" "}
            <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
              Google 的说明
            </a>
            与{" "}
            <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">
              Google 广告技术政策
            </a>
            。
          </li>
          <li>
            你可以在浏览器中拒绝或删除 Cookie；这不会影响浏览本站的正文内容，但可能影响广告的相关性展示。
          </li>
        </ul>

        <h2>3. 外部链接</h2>
        <p>
          项目详情页会提供 GitHub、微信公众号、知乎、小红书等外部链接。点击后你将进入第三方站点，
          其信息处理方式适用该站点自己的隐私政策，本站无法控制也不承担责任。
        </p>

        <h2>4. 儿童隐私</h2>
        <p>
          本站面向开发者与技术读者，内容涉及的技术项目虽包含儿童教育方向，但本站本身并非面向儿童的产品，
          不针对 13 岁以下儿童投放个性化广告，也不会主动收集儿童的个人信息。若监护人发现相关内容不妥，
          可通过下方邮箱联系删除。
        </p>

        <h2>5. 数据安全</h2>
        <p>
          本站为纯静态站点，不存储访问者数据，因此不存在访问者数据库被泄露的风险。站点通过 HTTPS
          提供访问。请注意，互联网上没有绝对安全的传输方式，浏览时请自行判断。
        </p>

        <h2>6. 你的权利</h2>
        <p>
          若你位于欧洲经济区、英国或美国加利福尼亚州等对个人数据有专门立法的地区，你通常有权了解、更正或删除与你相关的个人数据，
          并有权反对基于兴趣的广告。由于本站不保存个人数据，相关请求主要涉及第三方广告服务，
          请优先通过上文 Google 广告设置与 aboutads.info 处理；如需本站协助，可通过下方邮箱联系。
        </p>

        <h2>7. 政策更新</h2>
        <p>
          本政策可能随服务调整而更新，更新后会在本页修改“最后更新”日期。建议你在使用本站前查看本页。
        </p>

        <h2>8. 联系方式</h2>
        <p>
          与隐私相关的任何问题，请邮件联系：<a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          ，或查看 <Link href="/contact/">联系方式页</Link>。
        </p>
      </article>
    </div>
  );
}
