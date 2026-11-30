import type { ContentBlock } from "@/types/content";

/** 把结构化内容块渲染成页面正文（纯展示组件，无副作用） */
export default function ContentBlocks({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h2":
            return <h2 key={i}>{b.text}</h2>;
          case "h3":
            return <h3 key={i}>{b.text}</h3>;
          case "ul":
            return (
              <ul key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>{it}</li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>{it}</li>
                ))}
              </ol>
            );
          case "code":
            return (
              <pre key={i} className="code-block">
                {b.text}
              </pre>
            );
          case "quote":
            return (
              <blockquote key={i} className="note-quote">
                {b.text}
              </blockquote>
            );
          default:
            return <p key={i}>{b.text}</p>;
        }
      })}
    </>
  );
}
