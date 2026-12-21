function escapeHtml(raw: string) {
  return raw.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Tiny JSON syntax highlighter used by the recipe panel (data is our own). */
export function highlightJson(raw: string) {
  const safe = escapeHtml(raw);
  return safe.replace(
    /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?/g,
    (match, str: string | undefined, colon: string | undefined) => {
      if (str) {
        if (colon)
          return `<span class="text-lime">${str}</span><span class="text-paper/45">${colon}</span>`;
        return `<span class="text-orange">${str}</span>`;
      }
      return `<span class="text-sky">${match}</span>`;
    },
  );
}
