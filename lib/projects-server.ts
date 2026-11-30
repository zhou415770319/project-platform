import fs from "node:fs";
import path from "node:path";
import { STATUS_ORDER, type Project } from "@/types/project";

/**
 * 构建期读取公开项目数据（只能被 Server Component 调用）。
 * 数据源为 public/projects.public.json，由 `npm run build-data` 生成。
 */
export function getPublicProjects(): Project[] {
  const file = path.join(process.cwd(), "public", "projects.public.json");
  if (!fs.existsSync(file)) return [];
  try {
    const data = JSON.parse(fs.readFileSync(file, "utf-8")) as Project[];
    return Array.isArray(data) ? data.filter((p) => p && typeof p.id === "string") : [];
  } catch {
    return [];
  }
}

/** 按进度权重 + 更新时间排序 */
export function sortProjects(list: Project[]): Project[] {
  return [...list].sort(
    (a, b) =>
      STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}
