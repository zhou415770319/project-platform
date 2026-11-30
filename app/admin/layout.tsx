import type { Metadata } from "next";

/** 管理后台：不允许索引 */
export const metadata: Metadata = {
  title: "后台管理",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
