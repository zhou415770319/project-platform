import type { Metadata } from "next";

/** 登录页：不允许索引 */
export const metadata: Metadata = {
  title: "登录",
  robots: { index: false, follow: false },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
