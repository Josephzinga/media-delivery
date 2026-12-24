import type { JSX } from "react";

/** Rendu minimal d'un document Tiptap (JSON). À enrichir au besoin (liens, images). */
type Node = {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  content?: Node[];
};

function renderNodes(
  nodes: Node[] | undefined,
  keyPrefix = "n",
): JSX.Element[] {
  if (!nodes) return [];
  return nodes.map((node, i) => {
    const key = `${keyPrefix}-${i}`;
    const children = renderNodes(node.content, key);
    switch (node.type) {
      case "text": {
        let el: JSX.Element = <>{node.text}</>;
        for (const mark of node.marks ?? []) {
          if (mark.type === "bold") el = <strong>{el}</strong>;
          if (mark.type === "italic") el = <em>{el}</em>;
          if (mark.type === "underline") el = <u>{el}</u>;
          if (mark.type === "link" && mark.attrs?.href) {
            el = (
              <a
                href={String(mark.attrs.href)}
                className="text-green underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                {el}
              </a>
            );
          }
        }
        return <span key={key}>{el}</span>;
      }
      case "paragraph":
        return (
          <p key={key} className="mb-4 leading-relaxed last:mb-0">
            {children}
          </p>
        );
      case "heading": {
        const level = Number(node.attrs?.level ?? 2);
        return level <= 2 ? (
          <h2
            key={key}
            className="mb-3 mt-6 text-2xl font-extrabold uppercase first:mt-0"
          >
            {children}
          </h2>
        ) : (
          <h3 key={key} className="mb-2 mt-4 text-lg font-bold first:mt-0">
            {children}
          </h3>
        );
      }
      case "bulletList":
        return (
          <ul key={key} className="mb-4 list-disc space-y-1 pl-6">
            {children}
          </ul>
        );
      case "orderedList":
        return (
          <ol key={key} className="mb-4 list-decimal space-y-1 pl-6">
            {children}
          </ol>
        );
      case "listItem":
        return <li key={key}>{children}</li>;
      case "hardBreak":
        return <br key={key} />;
      default:
        return children.length > 0 ? <div key={key}>{children}</div> : <></>;
    }
  });
}

export function RichText({ body }: { body: unknown }) {
  if (!body || typeof body !== "object") return null;
  return <div>{renderNodes((body as { content?: Node[] }).content)}</div>;
}
