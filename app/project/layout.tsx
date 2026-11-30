import type { Metadata } from "next";

/** 该路由基于 ?id= 客户端渲染，仅用于登录后查看开发中项目，不对搜索引擎开放 */
export const metadata: Metadata = {
  title: "项目详情",
  robots: { index: false, follow: false },
};

export default function ProjectQueryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
