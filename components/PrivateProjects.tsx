"use client";

import { useEffect, useState } from "react";
import ProjectCard from "@/components/ProjectCard";
import { getSession } from "@/lib/session";
import { STATUS_ORDER, type Project } from "@/types/project";

/** 登录后才加载的「开发中项目」区块；未登录时完全不渲染，也不请求私密数据 */
export default function PrivateProjects() {
  const [items, setItems] = useState<Project[] | null>(null);

  useEffect(() => {
    if (!getSession()) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/projects.private.json", { cache: "no-store" });
        if (!res.ok) return;
        const list = (await res.json()) as Project[];
        list.sort(
          (a, b) =>
            STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
        if (!cancelled) setItems(list);
      } catch {
        /* 私密数据加载失败不影响公开页面 */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!items || items.length === 0) return null;

  return (
    <>
      <div className="section-title">
        <span>开发中项目（仅登录可见）</span>
        <span className="note">{items.length} 个</span>
      </div>
      <div className="grid">
        {items.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </div>
    </>
  );
}
