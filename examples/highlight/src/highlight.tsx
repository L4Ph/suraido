import { createHighlighter } from "@tanstack/highlight/core";
import { css } from "@tanstack/highlight/languages/css";
import { tsx } from "@tanstack/highlight/languages/tsx";
import type { Child } from "suraido.js";

/**
 * Only the languages this deck shows. The root entry registers all of them, which is a lot of
 * parser to ship for two blocks of source.
 */
const highlighter = createHighlighter({ languages: [css, tsx] });

/**
 * TanStack Highlight's tokens, written as spans.
 *
 * There is no `innerHTML` here, so the result is ordinary DOM: a redraw patches the text it
 * changed and leaves the spans alone. `th-token` and `th-<kind>` are the class names TanStack's
 * themes colour, and the rules that do it are in `slides.css`.
 *
 * One root, as every component here has: the spans go inside a single `th-source` span.
 */
export function Highlighted({ code, lang = "tsx" }: { code: string; lang?: string }): Child {
  return (
    <span class="th-source">
      {highlighter
        .tokenize(code, { lang })
        .tokens.map((token) =>
          token.className ? (
            <span class={`th-token th-${token.className}`}>{token.value}</span>
          ) : (
            token.value
          ),
        )}
    </span>
  );
}
