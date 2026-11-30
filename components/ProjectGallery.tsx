"use client";

import { useState } from "react";
import type { ProjectScreenshot } from "@/types/project";

export default function ProjectGallery({
  cover,
  name,
  screenshots,
}: {
  cover?: string;
  name: string;
  screenshots?: ProjectScreenshot[];
}) {
  const [viewSrc, setViewSrc] = useState<string | null>(null);

  return (
    <>
      {cover && (
        <button
          type="button"
          className="detail-cover"
          style={{ backgroundImage: `url(${cover})`, cursor: "zoom-in" }}
          onClick={() => setViewSrc(cover)}
          aria-label={`预览《${name}》封面图`}
        />
      )}

      {screenshots && screenshots.length > 0 && (
        <div className="link-block">
          <h3>项目截图</h3>
          <div className="shot-grid">
            {screenshots.map((s, i) => (
              <button
                className="shot"
                key={i}
                type="button"
                onClick={() => setViewSrc(s.src)}
              >
                <img src={s.src} alt={s.name ?? `${name} 截图 ${i + 1}`} loading="lazy" />
                {s.name && <span className="shot-name">{s.name}</span>}
              </button>
            ))}
          </div>
        </div>
      )}

      {viewSrc && (
        <div className="lightbox" onClick={() => setViewSrc(null)}>
          <img src={viewSrc} alt={`${name} 图片预览`} />
          <span className="lb-caption">点击任意处关闭</span>
        </div>
      )}
    </>
  );
}
