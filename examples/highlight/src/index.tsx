import { createThemeCss } from "@tanstack/highlight/theme";
import { githubLightTheme } from "@tanstack/highlight/themes/github-light";
import { Code, Cols, deck, Pad, slide } from "suraido.js";
import "suraido.js/deck.css";
import "suraido.js/themes/olivia.css";
import { Highlighted } from "./highlight.tsx";
import "./slides.css";

/**
 * The theme sets `--th-*` on :root; the token rules live in slides.css. Put in the head once
 * rather than in a slide, because every slide that shows source needs the variables.
 */
const style = document.createElement("style");
style.textContent = createThemeCss({ light: githubLightTheme, includeBaseStyles: false });
document.head.append(style);

const usage = `<Code label="src/index.tsx">
  <Highlighted code={source} />
</Code>`;

const component = [
  "const highlighter = createHighlighter({ languages: [css, tsx] });",
  "",
  'export function Highlighted({ code, lang = "tsx" }) {',
  "  return highlighter",
  "    .tokenize(code, { lang })",
  "    .tokens.map((token) =>",
  "      token.className ? (",
  "        <span class={`th-token th-${token.className}`}>{token.value}</span>",
  "      ) : (",
  "        token.value",
  "      ),",
  "    );",
  "}",
].join("\n");

const colour = `.th-token { color: var(--th-token); }
.th-keyword { color: var(--th-keyword); }
.th-string { color: var(--th-string); }
.th-comment { color: var(--th-comment); }
.th-function { color: var(--th-function); }
.th-tag { color: var(--th-tag); }`;

const Intro = slide({ path: "intro" }, () => (
  <Pad>
    <h2>Coloured code, no innerHTML</h2>
    <p>
      TanStack Highlight turns source into tokens. Pass them to <code>&lt;Code&gt;</code> as
      children and the result is ordinary DOM — a redraw patches the text and leaves the spans
      alone.
    </p>
    <Code label="src/index.tsx">
      <Highlighted code={usage} />
    </Code>
  </Pad>
));

const Tokens = slide({ path: "tokens" }, () => (
  <Pad>
    <h2>Tokens in, spans out</h2>
    <Cols ratio="1.25fr 1fr" align="start">
      <Code size="s" label="src/highlight.tsx">
        <Highlighted code={component} />
      </Code>
      <div>
        <p>
          <code>tokenize()</code> returns flat tokens: a <code>className</code> and the text it
          covers. Map each one to a span and the highlighter is done.
        </p>
        <ul>
          <li>No HTML string, so nothing to trust with innerHTML</li>
          <li>No plugin repainting the DOM behind the deck</li>
          <li>Only the languages this deck shows are bundled</li>
        </ul>
      </div>
    </Cols>
  </Pad>
));

const Colours = slide({ path: "colours" }, () => (
  <Pad>
    <h2>The colours are CSS</h2>
    <p>
      TanStack's themes publish the palette as <code>--th-*</code> variables. Which element carries
      which token is the only thing this deck has to say.
    </p>
    <Code label="src/slides.css">
      <Highlighted code={colour} lang="css" />
    </Code>
  </Pad>
));

deck([Intro, Tokens, Colours]);
