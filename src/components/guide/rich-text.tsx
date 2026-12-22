import type { GuideBlock } from "@/types/guide";
import { getDictionary } from "@/i18n/get-dictionary";
import { CopyCode } from "./copy-code";
import { Inline } from "./inline";

const keywords =
  "import|struct|class|final|func|let|var|enum|case|switch|if|else|guard|return|throw|throws|try|catch|do|in|async|await|protocol|extension|actor|init|deinit|private|public|set|mutating|weak|unowned|self|nil|true|false|some|any|where|is|as|static|default|override|for|while|defer";
const tokens = new RegExp(
  String.raw`(\/\/[^\n]*|<!--.*?-->)|("(?:\\.|[^"\\\n])*")|([@#]\w+|\b(?:${keywords})\b)|(\b[A-Z]\w*)`,
  "g",
);

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Small build-time highlighter: colours come from CSS so each theme keeps its contrast. */
function highlight(source: string) {
  let html = "";
  let last = 0;
  for (const match of source.matchAll(tokens)) {
    const kind = match[1] ? "c" : match[2] ? "s" : match[3] ? "k" : "t";
    html += escapeHtml(source.slice(last, match.index));
    html += `<span class="${kind}">${escapeHtml(match[0])}</span>`;
    last = match.index + match[0].length;
  }
  return html + escapeHtml(source.slice(last));
}

export async function Code({ source, plain }: { source: string; plain?: boolean }) {
  const { guide } = await getDictionary();
  const label = plain ? guide.diagram : guide.codeLabel;
  return (
    <div className="guide-code">
      <div className="flex items-center justify-between border-b border-line pl-4 pr-1">
        <span className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted">
          {plain ? guide.diagram : guide.code}
        </span>
        <CopyCode source={source} />
      </div>
      {/* Focusable so keyboard users can scroll long lines. */}
      <pre tabIndex={0} role="region" aria-label={label}>
        <code dangerouslySetInnerHTML={{ __html: plain ? escapeHtml(source) : highlight(source) }} />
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
