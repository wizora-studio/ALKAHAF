import React from "react";
import Link from "@/components/ui/intent-link";
import Image from "@/components/ui/cms-image";
import { isDynamicImageSrc } from "@/lib/cms-sections";
import { parseRichMarkdown, type RichInlineToken } from "@/lib/rich-text";

function renderInlineTokens(tokens: RichInlineToken[]): React.ReactNode[] {
  return tokens.map((tok, idx) => {
    if (tok.type === "text") {
      return <React.Fragment key={idx}>{tok.text}</React.Fragment>;
    }
    if (tok.type === "code") {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-[#FAF7F2] border border-[#EAE3D6] text-xs font-mono text-[#0B362A]"
        >
          {tok.text}
        </code>
      );
    }
    if (tok.type === "strong") {
      return (
        <strong key={idx} className="font-bold text-[#0B362A]">
          {renderInlineTokens(tok.children)}
        </strong>
      );
    }
    if (tok.type === "em") {
      return <em key={idx}>{renderInlineTokens(tok.children)}</em>;
    }
    if (tok.type === "u") {
      return (
        <u key={idx} className="decoration-[#C69E4B]/70 underline-offset-4">
          {renderInlineTokens(tok.children)}
        </u>
      );
    }
    if (tok.type === "link") {
      if (tok.isExternal) {
        return (
          <a
            key={idx}
            href={tok.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#0B362A] font-semibold underline decoration-[#C69E4B]/80 hover:text-[#9F7A38]"
          >
            {tok.text}
          </a>
        );
      }
      return (
        <Link
          key={idx}
          href={tok.href}
          className="text-[#0B362A] font-semibold underline decoration-[#C69E4B]/80 hover:text-[#9F7A38]"
        >
          {tok.text}
        </Link>
      );
    }
    return null;
  });
}

export function RichMarkdownContent({ markdown }: { markdown: string }) {
  const { blocks } = parseRichMarkdown(markdown);

  return (
    <div className="space-y-6">
      {blocks.map((block, idx) => {
        if (block.type === "heading") {
          if (block.level === 2) {
            return (
              <h2
                key={idx}
                id={block.id}
                className="text-2xl sm:text-3xl font-serif font-bold text-[#2D1C13] scroll-mt-24 pt-2"
              >
                {renderInlineTokens(block.tokens)}
              </h2>
            );
          }
          if (block.level === 3) {
            return (
              <h3
                key={idx}
                id={block.id}
                className="text-xl sm:text-2xl font-serif font-bold text-[#0B362A] scroll-mt-24 pt-1"
              >
                {renderInlineTokens(block.tokens)}
              </h3>
            );
          }
          return (
            <h4
              key={idx}
              id={block.id}
              className="text-lg font-serif font-bold text-[#2D1C13] scroll-mt-24"
            >
              {renderInlineTokens(block.tokens)}
            </h4>
          );
        }

        if (block.type === "paragraph") {
          return (
            <p
              key={idx}
              className="text-sm sm:text-base text-[#5C4A3E] leading-relaxed"
            >
              {renderInlineTokens(block.tokens)}
            </p>
          );
        }

        if (block.type === "blockquote") {
          return (
            <blockquote
              key={idx}
              className="border-l-4 border-[#C69E4B] bg-[#FAF7F2] px-5 py-4 rounded-r-2xl text-sm sm:text-base italic text-[#2D1C13]"
            >
              {renderInlineTokens(block.tokens)}
            </blockquote>
          );
        }

        if (block.type === "list") {
          if (block.ordered) {
            return (
              <ol
                key={idx}
                className="list-decimal pl-6 space-y-2 text-sm sm:text-base text-[#5C4A3E]"
              >
                {block.items.map((item, li) => (
                  <li key={li} className="leading-relaxed">
                    {renderInlineTokens(item.tokens)}
                  </li>
                ))}
              </ol>
            );
          }
          return (
            <ul
              key={idx}
              className="space-y-2.5 bg-white p-5 rounded-2xl border border-[#EAE3D6]"
            >
              {block.items.map((item, li) => (
                <li
                  key={li}
                  className="flex items-start gap-2.5 text-sm sm:text-base text-[#5C4A3E] leading-relaxed"
                >
                  <span className="mt-2 w-2 h-2 rounded-full bg-[#C5A059] shrink-0" />
                  <span>{renderInlineTokens(item.tokens)}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === "table") {
          return (
            <div
              key={idx}
              className="overflow-x-auto rounded-2xl border border-[#EAE3D6] bg-white"
            >
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#FAF7F2] border-b border-[#EAE3D6] text-[#2D1C13]">
                  <tr>
                    {block.headers.map((h, hi) => (
                      <th key={hi} className="px-4 py-3 font-bold">
                        {renderInlineTokens(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE3D6] text-[#5C4A3E]">
                  {block.rows.map((row, ri) => (
                    <tr key={ri}>
                      {row.map((cell, ci) => (
                        <td key={ci} className="px-4 py-3">
                          {renderInlineTokens(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (block.type === "image") {
          return (
            <figure
              key={idx}
              className="rounded-2xl overflow-hidden border border-[#EAE3D6] bg-white"
            >
              <Image
                src={block.src}
                alt={block.alt || "Article illustration"}
                width={1376}
                height={768}
                loading="lazy"
                quality={75}
                sizes="(max-width: 896px) 100vw, 896px"
                unoptimized={isDynamicImageSrc(block.src)}
                className="w-full h-auto max-h-[460px] object-cover"
              />
              {block.caption && (
                <figcaption className="px-4 py-2.5 text-xs text-[#6B5E55] bg-[#FAF7F2] border-t border-[#EAE3D6]">
                  {block.caption}
                </figcaption>
              )}
            </figure>
          );
        }

        return null;
      })}
    </div>
  );
}
