import type { GuideBlock } from "@/types/guide";
import { getDictionary } from "@/i18n/get-dictionary";
import { escapeHtml, highlightSwift } from "@/lib/highlight-swift";
import { CopyCode } from "./copy-code";
import { Inline } from "./inline";

export async function Code({ source, plain }: { source: string; plain?: boolean }) {
  const { guide } = await getDictionary();
  const label = plain ? guide.diagram : guide.codeLabel;
  return (
    <div className="guide-code swift-code">
      <div className="flex items-center justify-between pl-4 pr-1">
        <span className="text-sm text-muted">
          {plain ? guide.diagram : guide.code}
        </span>
        <CopyCode source={source} />
      </div>
      {/* Focusable so keyboard users can scroll long lines. */}
      <pre tabIndex={0} role="region" aria-label={label}>
        <code dangerouslySetInnerHTML={{ __html: plain ? escapeHtml(source) : highlightSwift(source) }} />
      </pre>
    </div>
  );
}

const looksLikeCode = (term: string) =>
  /[(){}@=<>_[\]]|^\./.test(term) ||
  (!/\s/.test(term) && (/^[a-z]/.test(term) || /[a-z][A-Z]/.test(term)));

export function Blocks({ blocks }: { blocks: GuideBlock[] }) {
  return blocks.map((block, i) => {
    if (typeof block === "string") {
      return (
        <p key={i}>
          <Inline text={block} />
        </p>
      );
    }
    if ("code" in block) return <Code key={i} source={block.code} />;
    if ("diagram" in block) return <Code key={i} source={block.diagram} plain />;
    if ("list" in block) {
      return (
        <ul key={i}>
          {block.list.map((item, n) => (
            <li key={n}>
              <Inline text={item} />
            </li>
          ))}
        </ul>
      );
    }
    return (
      <dl key={i} className="guide-terms">
        {block.terms.map(([term, detail], n) => (
          <div key={n}>
            <dt>{looksLikeCode(term) ? <code>{term}</code> : term}</dt>
            <dd>
              <Inline text={detail} />
            </dd>
          </div>
        ))}
      </dl>
    );
  });
}
