const keywords =
  "import|struct|class|final|func|let|var|enum|case|switch|if|else|guard|return|throw|throws|try|catch|do|in|async|await|protocol|extension|actor|init|deinit|private|public|set|mutating|weak|unowned|self|nil|true|false|some|any|where|is|as|static|default|override|for|while|defer";
const tokens = new RegExp(
  String.raw`(\/\/[^\n]*|<!--.*?-->)|("(?:\\.|[^"\\\n])*")|([@#]\w+|\b(?:${keywords})\b)|(\b[A-Z]\w*)`,
  "g",
);

export const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Small build-time highlighter: colours come from CSS so each theme keeps its contrast. */
export function highlightSwift(source: string) {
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
