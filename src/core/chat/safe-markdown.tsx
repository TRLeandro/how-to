import { Fragment, type ReactNode } from "react";

interface SafeMarkdownProps {
  content: string;
}

const INLINE_TOKEN_REGEX = /(`[^`\n]+`|\*\*[^*\n]+\*\*)/g;

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(INLINE_TOKEN_REGEX);
  const nodes: ReactNode[] = [];

  parts.forEach((part, idx) => {
    if (!part) {
      return;
    }

    const key = `${keyPrefix}-${idx}`;
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      nodes.push(
        <code
          key={key}
          className="rounded-md border border-border bg-surface-elevated px-1.5 py-0.5 font-mono text-[0.9em] text-accent"
        >
          {part.slice(1, -1)}
        </code>,
      );
      return;
    }

    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      nodes.push(
        <strong key={key} className="font-semibold text-text">
          {part.slice(2, -2)}
        </strong>,
      );
      return;
    }

    nodes.push(<Fragment key={key}>{part}</Fragment>);
  });

  return nodes;
}

function renderLinesWithBreaks(lines: string[], keyPrefix: string): ReactNode[] {
  return lines.map((line, index) => (
    <Fragment key={`${keyPrefix}-line-${index}`}>
      {index > 0 ? <br /> : null}
      {renderInline(line, `${keyPrefix}-l${index}`)}
    </Fragment>
  ));
}

/**
 * Renderizador seguro de Markdown simples (sem dangerouslySetInnerHTML).
 * Suporta parágrafos, listas (- / * e 1.), **negrito** e `código inline`.
 */
export function SafeMarkdown({ content }: SafeMarkdownProps) {
  const normalized = content.replace(/\r\n/g, "\n").trim();
  if (!normalized) {
    return null;
  }

  const rawBlocks = normalized.split(/\n{2,}/);

  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-text">
      {rawBlocks.map((block, blockIndex) => {
        const lines = block
          .split("\n")
          .map((line) => line.trimEnd())
          .filter((line) => line.trim().length > 0);

        if (lines.length === 0) {
          return null;
        }

        const isUnorderedList = lines.every((line) => /^[-*]\s+/.test(line));
        if (isUnorderedList) {
          return (
            <ul
              key={`block-${blockIndex}`}
              className="list-disc space-y-1 pl-5"
            >
              {lines.map((line, itemIndex) => (
                <li key={`ul-${blockIndex}-${itemIndex}`}>
                  {renderInline(
                    line.replace(/^[-*]\s+/, ""),
                    `ul-${blockIndex}-${itemIndex}`,
                  )}
                </li>
              ))}
            </ul>
          );
        }

        const isOrderedList = lines.every((line) => /^\d+\.\s+/.test(line));
        if (isOrderedList) {
          return (
            <ol
              key={`block-${blockIndex}`}
              className="list-decimal space-y-1 pl-5"
            >
              {lines.map((line, itemIndex) => (
                <li key={`ol-${blockIndex}-${itemIndex}`}>
                  {renderInline(
                    line.replace(/^\d+\.\s+/, ""),
                    `ol-${blockIndex}-${itemIndex}`,
                  )}
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={`block-${blockIndex}`}>
            {renderLinesWithBreaks(lines, `p-${blockIndex}`)}
          </p>
        );
      })}
    </div>
  );
}
