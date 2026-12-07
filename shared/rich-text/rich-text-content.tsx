import type { ReactNode } from "react";
import type { RichDocument, RichNode } from "./types";
import { safeHref } from "./validation";

const renderNode = (node: RichNode, key: string): ReactNode => {
  const children = node.content?.map((child, index) => renderNode(child, `${key}-${index}`));
  if (node.type === "text") {
    let text: ReactNode = node.text;
    node.marks?.forEach((mark, index) => {
      const markKey = `${key}-mark-${index}`;
      if (mark.type === "bold") text = <strong key={markKey}>{text}</strong>;
      if (mark.type === "italic") text = <em key={markKey}>{text}</em>;
      if (mark.type === "underline") text = <u key={markKey}>{text}</u>;
      if (mark.type === "strike") text = <s key={markKey}>{text}</s>;
      if (mark.type === "code") text = <code key={markKey}>{text}</code>;
      if (mark.type === "link") {
        const href = safeHref(mark.attrs?.href);
        if (href) text = <a key={markKey} href={href} rel="noopener noreferrer">{text}</a>;
      }
    });
    return <span key={key}>{text}</span>;
  }
  switch (node.type) {
    case "paragraph": return <p key={key}>{children || <br />}</p>;
    case "heading": return node.attrs?.level === 3 ? <h3 key={key}>{children}</h3> : <h2 key={key}>{children}</h2>;
    case "bulletList": return <ul key={key}>{children}</ul>;
    case "orderedList": return <ol key={key} start={node.attrs?.start}>{children}</ol>;
    case "listItem": return <li key={key}>{children}</li>;
    case "blockquote": return <blockquote key={key}>{children}</blockquote>;
    case "codeBlock": return <pre key={key}><code>{children}</code></pre>;
    case "hardBreak": return <br key={key} />;
    case "horizontalRule": return <hr key={key} />;
    default: return <div key={key}>{children}</div>;
  }
};

const RichTextContent = ({ content }: { content: RichDocument }) => (
  <div className="rich-text">{content.content.map((node, index) => renderNode(node, `node-${index}`))}</div>
);

export { RichTextContent };
