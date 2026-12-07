import type { RichDocument, RichNode } from "./types";
import { parseRichText } from "./validation";

const toRichDocument = (value: unknown): RichDocument => parseRichText(typeof value === "string"
  ? { type: "doc", content: [{ type: "paragraph", ...(value.length > 0 && { content: [{ type: "text", text: value }] }) }] }
  : value);

const hasRichContent = (document: RichDocument) => {
  const hasContent = (node: RichNode): boolean => !!node.text?.trim() || node.type === "horizontalRule" || !!node.content?.some(hasContent);
  return document.content.some(hasContent);
};

const richDocumentSignature = (value: unknown) => {
  const document = toRichDocument(value);
  const canonicalize = (node: RichNode): RichNode => ({
    ...node,
    ...(node.marks && { marks: [...node.marks].sort((a, b) => a.type.localeCompare(b.type)) }),
    ...(node.content && { content: node.content.map(canonicalize) }),
  });
  return JSON.stringify(canonicalize(document));
};

export { toRichDocument, hasRichContent, richDocumentSignature };
