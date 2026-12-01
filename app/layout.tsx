import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { ADSENSE_CLIENT, BAIDU_SITE_VERIFICATION, SITE_DESC, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME}｜个人项目与技术实践`,
    template: `%s｜${SITE_NAME}`,
  },
  description: SITE_DESC,
  keywords: [
    "个人项目",
    "项目作品集",
    "前端开发",
    "Next.js",
    "静态站点",
    "技术博客",
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  openGraph: {
    type: "website",
    locale: "zh_CN",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME}｜个人项目与技术实践`,
    description: SITE_DESC,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME}｜个人项目与技术实践`,
    description: SITE_DESC,
  },
  formatDetection: { telephone: false, email: false, address: false },
  // 百度站点验证：填了 BAIDU_SITE_VERIFICATION 才注入 meta
  verification: BAIDU_SITE_VERIFICATION
    ? { other: { "baidu-site-verification": BAIDU_SITE_VERIFICATION } }
    : undefined,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <Navbar />
        {children}
        <footer className="footer">
          <div className="footer-inner">
            <span>
              © {new Date().getFullYear()} {SITE_NAME}
            </span>
            <span className="footer-links">
              <a href="/about/">关于</a>
              <a href="/contact/">联系</a>
              <a href="/privacy/">隐私政策</a>
              <a href="/terms/">使用条款</a>
            </span>
          </div>
        </footer>

        {/* AdSense：仅在配置了发布商 ID 后加载，审核前保持为空 */}
        {ADSENSE_CLIENT && (
          <Script
            async
            strategy="afterInteractive"
            crossOrigin="anonymous"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          />
        )}
      </body>
    </html>
  );
}
