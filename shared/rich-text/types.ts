type RichMark = { type: string; attrs?: { href: string } };
type RichNode = { type: string; text?: string; attrs?: { level?: number; start?: number; language?: null }; marks?: RichMark[]; content?: RichNode[] };
type RichDocument = { type: "doc"; content: RichNode[] };

export type { RichMark, RichNode, RichDocument };
