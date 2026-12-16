export type RichInlineToken =
  | { type: "text"; text: string }
  | { type: "strong"; children: RichInlineToken[] }
  | { type: "em"; children: RichInlineToken[] }
  | { type: "u"; children: RichInlineToken[] }
  | { type: "code"; text: string }
  | { type: "link"; text: string; href: string; isExternal: boolean };

export type RichBlock =
  | { type: "heading"; level: 2 | 3 | 4; id: string; text: string; tokens: RichInlineToken[] }
  | { type: "paragraph"; text: string; tokens: RichInlineToken[] }
  | { type: "list"; ordered: boolean; items: Array<{ text: string; tokens: RichInlineToken[] }> }
  | { type: "blockquote"; text: string; tokens: RichInlineToken[] }
  | { type: "table"; headers: RichInlineToken[][]; rows: RichInlineToken[][][] }
  | { type: "image"; src: string; alt: string; caption?: string };

export interface ExtractedMarkdownFeatures {
  plainText: string;
  wordCount: number;
  readTimeMinutes: number;
  readTime: string;
  introText: string;
  h1OccurrencesInBody: number;
  headings: Array<{ level: 1 | 2 | 3 | 4; text: string; id: string }>;
  paragraphs: string[];
  internalLinks: Array<{ href: string; anchor: string; normalizedPath: string }>;
  externalLinks: Array<{ href: string; anchor: string }>;
  images: Array<{ src: string; alt: string; caption?: string }>;
}

const SITE_HOSTS = new Set([
  "alkahafacademy.com",
  "www.alkahafacademy.com",
  "localhost",
  "127.0.0.1",
]);

export function slugify(input: string): string {
  return String(input || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

export function normalizeRoutePath(raw: string): string {
  const cleaned = String(raw || "").trim().split("#")[0]?.split("?")[0] || "/";
  if (!cleaned || cleaned === "/") return "/";
  const withLead = cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
  return withLead.replace(/\/+$/, "") || "/";
}

export function isSafeHref(raw: string): boolean {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") || trimmed.startsWith("#")) return !trimmed.startsWith("//");
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === "http:" ||
      parsed.protocol === "https:" ||
      parsed.protocol === "mailto:" ||
      parsed.protocol === "tel:"
    );
  } catch {
    return false;
  }
}

export function sanitizeHref(raw: string, fallback = "#"): string {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  if (trimmed.startsWith("#")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === "http:" ||
      parsed.protocol === "https:" ||
      parsed.protocol === "mailto:" ||
      parsed.protocol === "tel:"
    ) {
      return parsed.toString();
    }
  } catch {
    // Allow relative slug-like href if safe
    if (/^[a-z0-9][a-z0-9/_-]*(\?[a-z0-9_=&%-]*)?(#[a-z0-9_-]+)?$/i.test(trimmed)) {
      return `/${trimmed}`;
    }
  }
  return fallback;
}

export function sanitizeImageUrl(raw: string): string {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    return "";
  }
  return "";
}

export function classifyLinkHref(href: string): {
  kind: "internal" | "external" | "anchor" | "other";
  normalizedPath?: string;
} {
  const trimmed = String(href || "").trim();
  if (!trimmed) return { kind: "other" };
  if (trimmed.startsWith("#")) return { kind: "anchor" };
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return { kind: "internal", normalizedPath: normalizeRoutePath(trimmed) };
  }
  if (/^mailto:|^tel:/i.test(trimmed)) return { kind: "other" };
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (SITE_HOSTS.has(host)) {
      return {
        kind: "internal",
        normalizedPath: normalizeRoutePath(parsed.pathname),
      };
    }
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return { kind: "external" };
    }
  } catch {
    return { kind: "other" };
  }
  return { kind: "other" };
}

export function stripHtmlTags(raw: string): string {
  return String(raw || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenizeInline(text: string): RichInlineToken[] {
  const source = String(text || "");
  if (!source) return [];

  const tokens: RichInlineToken[] = [];
  const pattern =
    /(\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|__([^_]+)__|<u>([\s\S]*?)<\/u>|\*([^*\n]+)\*|`([^`]+)`)/gi;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(source)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: "text", text: stripHtmlPreserveChars(source.slice(lastIndex, match.index)) });
    }

    if (match[2] !== undefined && match[3] !== undefined) {
      const safeUrl = sanitizeHref(match[3], "#");
      const info = classifyLinkHref(safeUrl);
      tokens.push({
        type: "link",
        text: stripHtmlPreserveChars(match[2]),
        href: safeUrl,
        isExternal: info.kind === "external",
      });
    } else if (match[4] !== undefined) {
      tokens.push({ type: "strong", children: tokenizeInline(match[4]) });
    } else if (match[5] !== undefined || match[6] !== undefined) {
      const inner = match[5] ?? match[6] ?? "";
      tokens.push({ type: "u", children: tokenizeInline(inner) });
    } else if (match[7] !== undefined) {
      tokens.push({ type: "em", children: tokenizeInline(match[7]) });
    } else if (match[8] !== undefined) {
      tokens.push({ type: "code", text: match[8] });
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < source.length) {
    tokens.push({ type: "text", text: stripHtmlPreserveChars(source.slice(lastIndex)) });
  }

  return tokens;
}

function stripHtmlPreserveChars(str: string): string {
  return str
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, "");
}

function inlineTokensToPlainText(tokens: RichInlineToken[]): string {
  return tokens
    .map((tok) => {
      if (tok.type === "text" || tok.type === "code" || tok.type === "link") {
        return tok.text;
      }
      return inlineTokensToPlainText(tok.children);
    })
    .join("");
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("|") && !trimmed.includes("-")) return false;
  return /^\|?(\s*:?-{3,}:?\s*\|)+(\s*:?-{3,}:?\s*\|?)?$/.test(trimmed);
}

export function sanitizeMarkdownInput(raw: string): string {
  return String(raw || "")
    .replace(/\r\n?/g, "\n")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(['"])[\s\S]*?\1/gi, "")
    .trim();
}

export function parseRichMarkdown(markdown: string): {
  blocks: RichBlock[];
  h1InBodyCount: number;
} {
  const clean = sanitizeMarkdownInput(markdown);
  if (!clean) return { blocks: [], h1InBodyCount: 0 };

  const lines = clean.split("\n");
  const blocks: RichBlock[] = [];
  let h1InBodyCount = 0;
  let i = 0;

  while (i < lines.length) {
    const line = lines[i] ?? "";
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Image line: ![alt](src) or ![alt | caption](src)
    const imgMatch = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/.exec(trimmed);
    if (imgMatch) {
      const safeSrc = sanitizeImageUrl(imgMatch[2] || "");
      if (safeSrc) {
        const rawAltCaption = (imgMatch[1] || "").split("|");
        const alt = (rawAltCaption[0] || "").trim();
        const caption = (imgMatch[3] || rawAltCaption[1] || "").trim() || undefined;
        blocks.push({ type: "image", src: safeSrc, alt, caption });
      }
      i += 1;
      continue;
    }

    // Headings (# .. ####) -> Note: article template owns the single H1, so `#` is flagged & rendered as H2
    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const rawLevel = headingMatch[1].length as 1 | 2 | 3 | 4;
      if (rawLevel === 1) h1InBodyCount += 1;
      const level = (rawLevel === 1 ? 2 : rawLevel) as 2 | 3 | 4;
      const tokens = tokenizeInline(headingMatch[2]);
      const text = inlineTokensToPlainText(tokens).trim();
      if (text) {
        blocks.push({
          type: "heading",
          level,
          id: slugify(text) || `section-${blocks.length + 1}`,
          text,
          tokens,
        });
      }
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && (lines[i] || "").trim().startsWith(">")) {
        quoteLines.push((lines[i] || "").trim().replace(/^>\s?/, ""));
        i += 1;
      }
      const combined = quoteLines.join(" ").trim();
      const tokens = tokenizeInline(combined);
      blocks.push({
        type: "blockquote",
        text: inlineTokensToPlainText(tokens),
        tokens,
      });
      continue;
    }

    // GFM Table
    if (
      trimmed.includes("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1] || "")
    ) {
      const headersRaw = splitTableRow(trimmed);
      const headers = headersRaw.map((h) => tokenizeInline(h));
      i += 2;
      const rows: RichInlineToken[][][] = [];
      while (i < lines.length) {
        const rowLine = (lines[i] || "").trim();
        if (!rowLine || !rowLine.includes("|")) break;
        const cells = splitTableRow(rowLine);
        rows.push(
          headers.map((_, idx) => tokenizeInline(cells[idx] ?? "")),
        );
        i += 1;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: Array<{ text: string; tokens: RichInlineToken[] }> = [];
      while (i < lines.length && /^[-*+]\s+/.test((lines[i] || "").trim())) {
        const content = (lines[i] || "").trim().replace(/^[-*+]\s+/, "");
        const tokens = tokenizeInline(content);
        items.push({ text: inlineTokensToPlainText(tokens), tokens });
        i += 1;
      }
      blocks.push({ type: "list", ordered: false, items });
      continue;
    }

    // Ordered list
    if (/^\d+[.)]\s+/.test(trimmed)) {
      const items: Array<{ text: string; tokens: RichInlineToken[] }> = [];
      while (i < lines.length && /^\d+[.)]\s+/.test((lines[i] || "").trim())) {
        const content = (lines[i] || "").trim().replace(/^\d+[.)]\s+/, "");
        const tokens = tokenizeInline(content);
        items.push({ text: inlineTokensToPlainText(tokens), tokens });
        i += 1;
      }
      blocks.push({ type: "list", ordered: true, items });
      continue;
    }

    // Paragraph (coalesce contiguous non-special lines)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = (lines[i] || "").trim();
      if (
        !cur ||
        /^(#{1,4})\s+/.test(cur) ||
        cur.startsWith(">") ||
        /^[-*+]\s+/.test(cur) ||
        /^\d+[.)]\s+/.test(cur) ||
        /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/.test(cur) ||
        (cur.includes("|") &&
          i + 1 < lines.length &&
          isTableSeparator(lines[i + 1] || ""))
      ) {
        break;
      }
      paraLines.push(cur);
      i += 1;
    }
    const combined = paraLines.join(" ").trim();
    if (combined) {
      const tokens = tokenizeInline(combined);
      blocks.push({
        type: "paragraph",
        text: inlineTokensToPlainText(tokens),
        tokens,
      });
    }
  }

  return { blocks, h1InBodyCount };
}

function collectLinksFromTokens(
  tokens: RichInlineToken[],
  internalLinks: ExtractedMarkdownFeatures["internalLinks"],
  externalLinks: ExtractedMarkdownFeatures["externalLinks"],
) {
  for (const tok of tokens) {
    if (tok.type === "link") {
      const classified = classifyLinkHref(tok.href);
      if (classified.kind === "internal" && classified.normalizedPath) {
        internalLinks.push({
          href: tok.href,
          anchor: tok.text,
          normalizedPath: classified.normalizedPath,
        });
      } else if (classified.kind === "external") {
        externalLinks.push({ href: tok.href, anchor: tok.text });
      }
    } else if ("children" in tok && Array.isArray(tok.children)) {
      collectLinksFromTokens(tok.children, internalLinks, externalLinks);
    }
  }
}

export function extractMarkdownFeatures(markdown: string): ExtractedMarkdownFeatures {
  const { blocks, h1InBodyCount } = parseRichMarkdown(markdown);
  const headings: ExtractedMarkdownFeatures["headings"] = [];
  const paragraphs: string[] = [];
  const internalLinks: ExtractedMarkdownFeatures["internalLinks"] = [];
  const externalLinks: ExtractedMarkdownFeatures["externalLinks"] = [];
  const images: ExtractedMarkdownFeatures["images"] = [];
  const textParts: string[] = [];

  for (const block of blocks) {
    if (block.type === "heading") {
      headings.push({ level: block.level, text: block.text, id: block.id });
      textParts.push(block.text);
      collectLinksFromTokens(block.tokens, internalLinks, externalLinks);
    } else if (block.type === "paragraph") {
      paragraphs.push(block.text);
      textParts.push(block.text);
      collectLinksFromTokens(block.tokens, internalLinks, externalLinks);
    } else if (block.type === "blockquote") {
      paragraphs.push(block.text);
      textParts.push(block.text);
      collectLinksFromTokens(block.tokens, internalLinks, externalLinks);
    } else if (block.type === "list") {
      for (const item of block.items) {
        textParts.push(item.text);
        collectLinksFromTokens(item.tokens, internalLinks, externalLinks);
      }
    } else if (block.type === "table") {
      for (const cell of block.headers) {
        textParts.push(inlineTokensToPlainText(cell));
        collectLinksFromTokens(cell, internalLinks, externalLinks);
      }
      for (const row of block.rows) {
        for (const cell of row) {
          textParts.push(inlineTokensToPlainText(cell));
          collectLinksFromTokens(cell, internalLinks, externalLinks);
        }
      }
    } else if (block.type === "image") {
      images.push({ src: block.src, alt: block.alt, caption: block.caption });
    }
  }

  const plainText = textParts.join("\n\n").trim();
  const words = plainText ? plainText.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const readTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));
  const introText = paragraphs[0] || words.slice(0, 100).join(" ");

  return {
    plainText,
    wordCount,
    readTimeMinutes,
    readTime: `${readTimeMinutes} min read`,
    introText,
    h1OccurrencesInBody: h1InBodyCount,
    headings,
    paragraphs,
    internalLinks,
    externalLinks,
    images,
  };
}

export function staticSectionsToMarkdown(
  sections: Array<{
    heading: string;
    paragraphs: string[];
    bullets?: string[];
    table?: { headers: string[]; rows: string[][]; note?: string };
  }>,
): string {
  const parts: string[] = [];
  for (const section of sections || []) {
    if (section.heading?.trim()) {
      parts.push(`## ${section.heading.trim()}`);
    }
    for (const p of section.paragraphs || []) {
      if (p?.trim()) parts.push(p.trim());
    }
    if (section.bullets && section.bullets.length > 0) {
      parts.push(
        section.bullets
          .filter((b) => b?.trim())
          .map((b) => `- ${b.trim()}`)
          .join("\n"),
      );
    }
    const tbl = section.table;
    if (tbl && tbl.headers?.length > 0) {
      const escCell = (val: string) =>
        String(val || "")
          .replace(/\|/g, "\\|")
          .replace(/\r?\n/g, " ")
          .trim();
      const headerLine = `| ${tbl.headers.map(escCell).join(" | ")} |`;
      const dividerLine = `| ${tbl.headers.map(() => "---").join(" | ")} |`;
      const rowLines = (tbl.rows || []).map(
        (row) => `| ${tbl.headers.map((_, i) => escCell(row[i] || "")).join(" | ")} |`,
      );
      parts.push([headerLine, dividerLine, ...rowLines].join("\n"));
      if (tbl.note?.trim()) {
        parts.push(`*${tbl.note.trim()}*`);
      }
    }
  }
  return parts.join("\n\n").trim();
}
