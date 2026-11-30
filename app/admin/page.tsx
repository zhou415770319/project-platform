"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import ContentBlocks from "@/components/ContentBlocks";
import { parseMarkdown } from "@/lib/markdown";
import { clearSession, getSession } from "@/lib/session";
import type { NoteSource } from "@/types/content";
import {
  STATUS_BADGE,
  STATUS_LABEL,
  type PlatformLink,
  type Project,
  type ProjectStatus,
} from "@/types/project";

const STATUSES: ProjectStatus[] = ["INIT", "DEV", "MVP", "FULL_RELEASE"];
const PLATFORMS = ["GitHub", "微信公众号", "知乎", "小红书", "网站", "其他"];

const todayStr = () => new Date().toISOString().slice(0, 10);

function emptyNote(): NoteSource {
  return {
    slug: "",
    title: "",
    date: todayStr(),
    summary: "",
    tags: [],
    show: true,
    body: "",
  };
}

function emptyForm(): Project {
  const now = new Date().toISOString();
  return {
    id: "",
    name: "",
    cover: "",
    screenshots: [],
    links: [],
    shortDesc: "",
    description: "",
    status: "INIT",
    completion: 100,
    showNextPlan: true,
    showLinks: true,
    nextPlan: "",
    devTool: "workbuddy",
    createdAt: now,
    updatedAt: now,
  };
}

/** 读取图片并压缩为 dataURL（限制最大边长，控制体积） */
function fileToDataUrl(file: File, maxDim = 1200, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        const scale = Math.min(1, maxDim / Math.max(width, height));
        width = Math.round(width * scale);
        height = Math.round(height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d")!.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function AdminPage() {
  const router = useRouter();
  const shotFileRef = useRef<HTMLInputElement>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const noteImportRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [notes, setNotes] = useState<NoteSource[]>([]);
  const [importMsg, setImportMsg] = useState("");

  // 弹框
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Project>(emptyForm());
  // 弹框内图片灯箱预览
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  // 截图上传处理中
  const [uploading, setUploading] = useState(false);

  // 文章弹框
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [noteEditing, setNoteEditing] = useState(false);
  const [noteForm, setNoteForm] = useState<NoteSource>(emptyNote());
  const [noteTagText, setNoteTagText] = useState("");
  const [notePreview, setNotePreview] = useState(false);
  const noteTags = useMemo(
    () => noteTagText.split(/[,，、]/).map((t) => t.trim()).filter(Boolean),
    [noteTagText]
  );
  const previewBlocks = useMemo(
    () => (notePreview ? parseMarkdown(noteForm.body) : []),
    [notePreview, noteForm.body]
  );

  // 鉴权 + 加载全部数据
  useEffect(() => {
    (async () => {
      if (!getSession()) {
        router.replace("/login");
        return;
      }
      setAuthed(true);

      const pubRes = await fetch("/projects.public.json", { cache: "no-store" });
      const pub = (await pubRes.json()) as Project[];
      const privRes = await fetch("/projects.private.json", { cache: "no-store" });
      const priv = (await privRes.json()) as Project[];

      setProjects(
        [...pub, ...priv].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      );

      try {
        const notesRes = await fetch("/notes.json", { cache: "no-store" });
        if (notesRes.ok) {
          const list = (await notesRes.json()) as NoteSource[];
          setNotes(
            (Array.isArray(list) ? list : []).sort((a, b) =>
              (b.date || "").localeCompare(a.date || "")
            )
          );
        }
      } catch {
        /* 没有文章数据时忽略 */
      }

      setLoading(false);
    })();
  }, [router]);

  const set = <K extends keyof Project>(field: K, value: Project[K]) =>
    setForm((f) => ({ ...f, [field]: value }));

  // —— 弹框操作 ——
  const openAdd = () => {
    setEditing(false);
    setForm(emptyForm());
    setModalOpen(true);
  };
  const openEdit = (p: Project) => {
    setEditing(true);
    setForm({ ...p, screenshots: p.screenshots ?? [], links: p.links ?? [] });
    setModalOpen(true);
  };
  const closeModal = () => setModalOpen(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();
    if (editing) {
      setProjects((list) =>
        list.map((p) => (p.id === form.id ? { ...form, updatedAt: now } : p))
      );
    } else {
      const id =
        form.id.trim() ||
        "proj-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      setProjects((list) => [
        { ...form, id, createdAt: form.createdAt, updatedAt: now },
        ...list,
      ]);
    }
    closeModal();
  };

  const remove = (id: string) => {
    if (confirm("确定删除该项目？删除仅影响本地数据，未导出提交不会影响线上。")) {
      setProjects((list) => list.filter((p) => p.id !== id));
    }
  };

  // —— 文章：增 / 改 / 删 / 展示开关 ——
  const openNoteAdd = () => {
    setNoteEditing(false);
    setNoteForm(emptyNote());
    setNoteTagText("");
    setNotePreview(false);
    setNoteModalOpen(true);
  };
  const openNoteEdit = (n: NoteSource) => {
    setNoteEditing(true);
    setNoteForm({ ...n, tags: n.tags ?? [], show: n.show !== false });
    setNoteTagText((n.tags ?? []).join("、"));
    setNotePreview(false);
    setNoteModalOpen(true);
  };
  const closeNoteModal = () => setNoteModalOpen(false);

  const submitNote = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = (noteForm.slug || "").trim() || "note-" + Date.now().toString(36);
    if (!/^[a-z0-9-]+$/.test(slug)) {
      alert("文章 slug 只能包含小写字母、数字和连字符（-）。");
      return;
    }
    const dup = notes.some((n) => n.slug === slug && (!noteEditing || n.slug !== noteForm.slug));
    if (dup) {
      alert(`slug「${slug}」已被其他文章占用，请换一个。`);
      return;
    }
    const next: NoteSource = {
      ...noteForm,
      slug,
      title: noteForm.title.trim(),
      summary: noteForm.summary.trim(),
      date: noteForm.date || todayStr(),
      tags: noteTags,
      show: noteForm.show !== false,
      body: noteForm.body,
    };
    if (noteEditing) {
      setNotes((list) => list.map((n) => (n.slug === noteForm.slug ? next : n)));
    } else {
      setNotes((list) => [next, ...list]);
    }
    closeNoteModal();
  };

  const removeNote = (slug: string) => {
    if (confirm(`确定删除文章「${slug}」？删除仅影响本地数据，未导出提交不会影响线上。`)) {
      setNotes((list) => list.filter((n) => n.slug !== slug));
    }
  };

  const toggleNoteShow = (slug: string) =>
    setNotes((list) =>
      list.map((n) => (n.slug === slug ? { ...n, show: n.show === false } : n))
    );

  const exportNotes = () => {
    const blob = new Blob([JSON.stringify(notes, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "notes.raw.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const onImportNotes = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const raw = JSON.parse(reader.result as string);
        const incoming: NoteSource[] = Array.isArray(raw) ? raw : (raw as any).notes ?? [];
        if (incoming.length === 0) throw new Error("empty");
        setNotes((list) => {
          const map = new Map(list.map((n) => [n.slug, n]));
          for (const n of incoming) {
            if (!n || typeof n.slug !== "string" || !n.title) continue;
            map.set(n.slug, { ...map.get(n.slug), ...n });
          }
          return [...map.values()].sort((a, b) =>
            (b.date || "").localeCompare(a.date || "")
          );
        });
        setImportMsg(`文章导入完成：共 ${incoming.length} 篇。记得导出并 build-data 上线。`);
      } catch {
        alert("导入失败：请选择有效的文章 JSON（数组，或 { notes: [...] }）。");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  // —— 截图：上传（并行处理、逐张即时显示）/ 删除 / 改名 / 手动URL ——
  const onUploadShots = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    setUploading(true);
    const jobs = files.map(async (file) => {
      try {
        const src = await fileToDataUrl(file);
        setForm((f) => ({
          ...f,
          screenshots: [
            ...(f.screenshots ?? []),
            { src, name: file.name.replace(/\.[^.]+$/, "") },
          ],
        }));
      } catch {
        alert(`上传失败：${file.name}`);
      }
    });
    await Promise.all(jobs);
    setUploading(false);
  };
  const removeShot = (i: number) =>
    setForm((f) => ({
      ...f,
      screenshots: (f.screenshots ?? []).filter((_, idx) => idx !== i),
    }));
  const renameShot = (i: number, name: string) =>
    setForm((f) => ({
      ...f,
      screenshots: (f.screenshots ?? []).map((s, idx) =>
        idx === i ? { ...s, name } : s
      ),
    }));
  const appendUrlShot = (url: string) => {
    const u = url.trim();
    if (!u) return;
    setForm((f) => ({
      ...f,
      screenshots: [...(f.screenshots ?? []), { src: u }],
    }));
  };

  // —— 平台链路：增 / 改 / 删 ——
  const addLink = () =>
    setForm((f) => ({
      ...f,
      links: [...(f.links ?? []), { platform: "GitHub", title: "", url: "", show: true }],
    }));
  const setLink = <K extends keyof PlatformLink>(
    i: number,
    field: K,
    value: PlatformLink[K]
  ) =>
    setForm((f) => ({
      ...f,
      links: (f.links ?? []).map((l, idx) =>
        idx === i ? { ...l, [field]: value } : l
      ),
    }));
  const removeLink = (i: number) =>
    setForm((f) => ({
      ...f,
      links: (f.links ?? []).filter((_, idx) => idx !== i),
    }));

  // —— 导入数据（支持从别的项目导出的 JSON 合并进来）——
  const onImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const raw = JSON.parse(reader.result as string);
        const incoming: Project[] = Array.isArray(raw) ? raw : (raw as any).projects ?? [];
        if (incoming.length === 0) throw new Error("empty");
        setProjects((list) => {
          const map = new Map(list.map((p) => [p.id, p]));
          let added = 0;
          let updated = 0;
          for (const p of incoming) {
            if (!p || typeof p.id !== "string" || !p.name) continue;
            if (map.has(p.id)) {
              map.set(p.id, { ...map.get(p.id)!, ...p });
              updated++;
            } else {
              map.set(p.id, p);
              added++;
            }
          }
          const next = [...map.values()].sort((a, b) =>
            b.updatedAt.localeCompare(a.updatedAt)
          );
          setImportMsg(`导入完成：新增 ${added} 个，更新 ${updated} 个。记得导出并 build-data 上线。`);
          return next;
        });
      } catch {
        alert("导入失败：请选择有效的项目 JSON（数组，或 { projects: [...] }）。");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  // —— 导出明文 JSON ——
  const exportRaw = () => {
    const blob = new Blob([JSON.stringify(projects, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "projects.raw.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const logout = () => {
    clearSession();
    router.push("/login");
  };

  if (loading)
    return <div className="container"><div className="loading">验证登录中…</div></div>;
  if (!authed) return null;

  return (
    <div className="container">
      <div className="admin-toolbar">
        <h1>管理后台</h1>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn-primary" onClick={openAdd}>
            ＋ 新增项目
          </button>
          <button className="btn-secondary" onClick={() => importRef.current?.click()}>
            导入数据
          </button>
          <button className="btn-secondary" onClick={exportRaw}>
            导出数据 JSON
          </button>
          <button className="btn-danger" onClick={logout}>
            退出登录
          </button>
        </div>
      </div>
      <input
        ref={importRef}
        type="file"
        accept="application/json,.json"
        style={{ display: "none" }}
        onChange={onImportFile}
      />
      {importMsg && (
        <p style={{ color: "var(--green)", fontSize: 13, margin: "0 0 10px" }}>{importMsg}</p>
      )}

      {/* 项目列表 */}
      <div className="section-title">
        <span>项目列表</span>
        <span className="note">{projects.length} 个</span>
      </div>
      {projects.length === 0 ? (
        <div className="empty">暂无项目，点击右上角「新增项目」添加，或「导入数据」导入。</div>
      ) : (
        <div className="proj-list">
          {projects.map((p) => (
            <div className="proj-row" key={p.id}>
              <div className="proj-row-info">
                <div className="proj-row-name">
                  {p.name}
                  <span className={STATUS_BADGE[p.status]}>
                    {STATUS_LABEL[p.status]}
                  </span>
                </div>
                <div className="proj-row-desc">{p.shortDesc}</div>
              </div>
              <div className="proj-row-actions">
                <button className="btn-secondary" onClick={() => openEdit(p)}>
                  编辑
                </button>
                <button className="btn-danger" onClick={() => remove(p.id)}>
                  删除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 文章管理 */}
      <div className="section-title" style={{ marginTop: 34 }}>
        <span>文章列表</span>
        <span className="note">
          {notes.length} 篇 · 展示 {notes.filter((n) => n.show !== false).length} 篇
        </span>
      </div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
        <button className="btn-primary" onClick={openNoteAdd}>
          ＋ 新增文章
        </button>
        <button className="btn-secondary" onClick={() => noteImportRef.current?.click()}>
          导入文章 JSON
        </button>
        <button className="btn-secondary" onClick={exportNotes}>
          导出文章 JSON
        </button>
      </div>
      <input
        ref={noteImportRef}
        type="file"
        accept="application/json,.json"
        style={{ display: "none" }}
        onChange={onImportNotes}
      />
      {notes.length === 0 ? (
        <div className="empty">暂无文章，点击「新增文章」开始写。</div>
      ) : (
        <div className="proj-list">
          {notes.map((n) => (
            <div className="proj-row" key={n.slug}>
              <div className="proj-row-info">
                <div className="proj-row-name">
                  {n.title}
                  <span className={n.show === false ? "badge badge-init" : "badge badge-full"}>
                    {n.show === false ? "已隐藏" : "展示中"}
                  </span>
                </div>
                <div className="proj-row-desc">
                  {n.date} · /notes/{n.slug}/ · {(n.tags ?? []).join(" / ") || "无标签"}
                </div>
              </div>
              <div className="proj-row-actions">
                <button className="btn-secondary" onClick={() => toggleNoteShow(n.slug)}>
                  {n.show === false ? "展示" : "隐藏"}
                </button>
                <button className="btn-secondary" onClick={() => openNoteEdit(n)}>
                  编辑
                </button>
                <button className="btn-danger" onClick={() => removeNote(n.slug)}>
                  删除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 新增 / 编辑 弹框 */}
      {modalOpen && (
        <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) closeModal(); }}>
          <div className="modal">
            <div className="modal-header">
              <h2>{editing ? "编辑项目" : "新增项目"}</h2>
              <button className="modal-close" onClick={closeModal} aria-label="关闭">
                ×
              </button>
            </div>
            <form onSubmit={submit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div>
                    <label>项目名称 *</label>
                    <input className="field" value={form.name} onChange={(e) => set("name", e.target.value)} required />
                  </div>
                  <div>
                    <label>项目 ID（留空自动生成）</label>
                    <input className="field" value={form.id} onChange={(e) => set("id", e.target.value)} disabled={editing} />
                  </div>
                  <div className="full">
                    <label>封面图 URL</label>
                    <input className="field" value={form.cover} onChange={(e) => set("cover", e.target.value)} placeholder="图床 / COS 链接，或 /screenshots/xxx.png，可留空" />
                    {form.cover && (
                      <img
                        src={form.cover}
                        alt="封面预览"
                        onClick={() => setPreviewSrc(form.cover!)}
                        style={{ display: "block", marginTop: 8, height: 84, borderRadius: 6, border: "1px solid var(--border)", cursor: "zoom-in" }}
                        title="点击在本页预览"
                      />
                    )}
                  </div>

                  {/* 项目截图：上传 + 删除 */}
                  <div className="full">
                    <label>项目截图（支持上传本地图片、手动填 URL；每张可写说明、可删除）</label>
                    <div className="shot-upload-row">
                      <button type="button" className="btn-secondary" onClick={() => shotFileRef.current?.click()} disabled={uploading}>
                        {uploading ? "⏳ 处理图片中…" : "📁 上传截图"}
                      </button>
                      <input
                        className="field"
                        placeholder="或填图片 URL，回车添加"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            appendUrlShot((e.target as HTMLInputElement).value);
                            (e.target as HTMLInputElement).value = "";
                          }
                        }}
                      />
                    </div>
                    <input
                      ref={shotFileRef}
                      type="file"
                      accept="image/*"
                      multiple
                      style={{ display: "none" }}
                      onChange={onUploadShots}
                    />
                    {form.screenshots && form.screenshots.length > 0 ? (
                      <div className="shot-manage">
                        {form.screenshots.map((s, i) => (
                          <div className="shot-manage-item" key={i}>
                            <img src={s.src} alt="" onClick={() => setPreviewSrc(s.src)} style={{ cursor: "zoom-in" }} title="点击在本页预览" />
                            <input
                              className="field"
                              value={s.name ?? ""}
                              placeholder="截图说明（可选）"
                              onChange={(e) => renameShot(i, e.target.value)}
                            />
                            <button type="button" className="btn-danger" onClick={() => removeShot(i)}>
                              删除
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="hint">尚未添加截图，可点击「上传截图」选择本地图片，或手动填写 /screenshots/xxx.png 链接。</p>
                    )}
                  </div>

                  <div className="full">
                    <label>简短简介 *（首页卡片）</label>
                    <input className="field" value={form.shortDesc} onChange={(e) => set("shortDesc", e.target.value)} required />
                  </div>
                  <div className="full">
                    <label>详细描述 *</label>
                    <textarea className="field" rows={4} value={form.description} onChange={(e) => set("description", e.target.value)} required />
                  </div>
                  <div>
                    <label>项目进度</label>
                    <select className="field" value={form.status} onChange={(e) => set("status", e.target.value as ProjectStatus)}>
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label>完成度（%）</label>
                    <input
                      className="field"
                      type="number"
                      min={0}
                      max={100}
                      value={form.completion ?? ""}
                      onChange={(e) => set("completion", e.target.value === "" ? undefined : Math.min(100, Math.max(0, Number(e.target.value))))}
                    />
                  </div>
                  <div>
                    <label>开发工具（默认 workbuddy）</label>
                    <input className="field" value={form.devTool} onChange={(e) => set("devTool", e.target.value)} />
                  </div>
                  <div className="full">
                    <label>后续计划</label>
                    <textarea className="field" rows={2} value={form.nextPlan} onChange={(e) => set("nextPlan", e.target.value)} />
                    <label className="field-check">
                      <input type="checkbox" checked={form.showNextPlan !== false} onChange={(e) => set("showNextPlan", e.target.checked)} />
                      在项目详情页展示后续计划
                    </label>
                  </div>

                  {/* 平台链路：动态添加 */}
                  <div className="full">
                    <label>平台链路（源码 / 文档 / 推广 / 获客等，支持动态添加多条）</label>
                    {form.links && form.links.length > 0 && (
                      <div className="link-manage">
                        {form.links.map((l, i) => (
                          <div className="link-item-edit" key={i}>
                            <div className="link-manage-row">
                              <select
                                className="field link-select"
                                value={l.platform}
                                onChange={(e) => setLink(i, "platform", e.target.value)}
                              >
                                {PLATFORMS.map((p) => (
                                  <option key={p} value={p}>{p}</option>
                                ))}
                              </select>
                              <input
                                className="field link-title"
                                value={l.title}
                                placeholder="标题，如：源码仓库"
                                onChange={(e) => setLink(i, "title", e.target.value)}
                              />
                              <input
                                className="field link-url"
                                value={l.url}
                                placeholder="https://…"
                                onChange={(e) => setLink(i, "url", e.target.value)}
                              />
                              <label className="field-check" title="是否在详情页展示">
                                <input
                                  type="checkbox"
                                  checked={l.show !== false}
                                  onChange={(e) => setLink(i, "show", e.target.checked)}
                                />
                                展示
                              </label>
                              <button type="button" className="btn-danger" onClick={() => removeLink(i)}>
                                删除
                              </button>
                            </div>
                            <input
                              className="field"
                              value={l.desc ?? ""}
                              placeholder="描述（可选），如：技术文档发布在微信公众号"
                              onChange={(e) => setLink(i, "desc", e.target.value)}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                    <button type="button" className="btn-secondary" onClick={addLink}>
                      ＋ 添加链接
                    </button>
                    <label className="field-check" style={{ marginTop: 10 }}>
                      <input type="checkbox" checked={form.showLinks !== false} onChange={(e) => set("showLinks", e.target.checked)} />
                      在项目详情页展示平台链接
                    </label>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={closeModal}>
                  取消
                </button>
                <button type="submit" className="btn-primary">
                  {editing ? "保存修改" : "添加项目"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 文章 新增 / 编辑 弹框 */}
      {noteModalOpen && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeNoteModal();
          }}
        >
          <div className="modal modal-wide">
            <div className="modal-header">
              <h2>{noteEditing ? "编辑文章" : "新增文章"}</h2>
              <button className="modal-close" onClick={closeNoteModal} aria-label="关闭">
                ×
              </button>
            </div>
            <form onSubmit={submitNote}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="full">
                    <label>标题 *</label>
                    <input
                      className="field"
                      value={noteForm.title}
                      onChange={(e) => setNoteForm((f) => ({ ...f, title: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <label>slug（留空自动生成，只用小写字母/数字/-）</label>
                    <input
                      className="field"
                      value={noteForm.slug}
                      onChange={(e) => setNoteForm((f) => ({ ...f, slug: e.target.value }))}
                      disabled={noteEditing}
                      placeholder="如 quantum-computing-core-points"
                    />
                  </div>
                  <div>
                    <label>日期</label>
                    <input
                      className="field"
                      type="date"
                      value={noteForm.date}
                      onChange={(e) => setNoteForm((f) => ({ ...f, date: e.target.value }))}
                    />
                  </div>
                  <div className="full">
                    <label>摘要 *（列表页与搜索结果里显示的一段话）</label>
                    <textarea
                      className="field"
                      rows={2}
                      value={noteForm.summary}
                      onChange={(e) => setNoteForm((f) => ({ ...f, summary: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="full">
                    <label>标签（用「、」或英文逗号分隔）</label>
                    <input
                      className="field"
                      value={noteTagText}
                      onChange={(e) => setNoteTagText(e.target.value)}
                      placeholder="如 量子计算、Qiskit、算法"
                    />
                  </div>
                  <div className="full">
                    <label className="field-check">
                      <input
                        type="checkbox"
                        checked={noteForm.show !== false}
                        onChange={(e) => setNoteForm((f) => ({ ...f, show: e.target.checked }))}
                      />
                      在站内展示（取消则不出现在文章列表/首页/sitemap，也不生成页面）
                    </label>
                  </div>

                  <div className="full">
                    <label>
                      正文（Markdown：<code>## 小标题</code>、<code>- 列表</code>、
                      <code>1. 有序</code>、<code>``` 代码块</code>、<code>&gt; 引用</code>，空行分段）
                    </label>
                    <textarea
                      className="field note-body"
                      rows={16}
                      value={noteForm.body}
                      onChange={(e) => setNoteForm((f) => ({ ...f, body: e.target.value }))}
                      placeholder={"先写一段开场，说明这篇解决什么问题。\n\n## 一、第一个小节\n\n正文段落……"}
                    />
                    <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 10 }}>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => setNotePreview((v) => !v)}
                      >
                        {notePreview ? "收起预览" : "预览效果"}
                      </button>
                      <span className="hint">
                        {noteForm.body.replace(/\s/g, "").length} 字 · 约{" "}
                        {Math.max(1, Math.round(noteForm.body.replace(/\s/g, "").length / 400))} 分钟
                      </span>
                    </div>
                    {notePreview && (
                      <div className="note-preview prose">
                        <h1>{noteForm.title || "（未填写标题）"}</h1>
                        <p className="muted">
                          {noteForm.date} · {noteTags.join(" / ")}
                        </p>
                        <ContentBlocks blocks={previewBlocks} />
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={closeNoteModal}>
                  取消
                </button>
                <button type="submit" className="btn-primary">
                  {noteEditing ? "保存修改" : "添加文章"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 弹框内图片预览灯箱 */}
      {previewSrc && (
        <div className="lightbox" onClick={() => setPreviewSrc(null)}>
          <img src={previewSrc} alt="图片预览" />
          <span className="lb-caption">点击任意处关闭</span>
        </div>
      )}

      {/* 上线步骤说明 */}
      <div className="export-box">
        <strong>上线步骤（新增/修改/导入项目或文章后）</strong>
        <ol>
          <li>
            项目：点击 <b>导出数据 JSON</b>，把下载的 <code>projects.raw.json</code> 覆盖到
            <code>data/projects.raw.json</code>。
          </li>
          <li>
            文章：点击 <b>导出文章 JSON</b>，把下载的 <code>notes.raw.json</code> 覆盖到
            <code>data/notes.raw.json</code>。
          </li>
          <li>
            执行 <code>npm run build-data</code>：重新生成
            <code>public/projects.public.json</code>、<code>public/projects.private.json</code>、
            <code>public/notes.json</code> 与 <code>public/sitemap.xml</code>。
          </li>
          <li>提交 <code>data/</code> 源文件与 <code>public/</code> 产物到 Git 并推送到 <b>main</b> 分支。</li>
          <li>EdgeOne 检测到 main 分支更新后自动重新部署，线上即为最新内容。</li>
        </ol>
      </div>
    </div>
  );
}
