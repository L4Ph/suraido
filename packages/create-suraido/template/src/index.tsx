import { Cover, deck, font, Pad, slide, Step } from "suraido.js";
import "suraido.js/deck.css";
import "suraido.js/themes/olivia.css";
import "./slides.css";

// The font the deck is in, by its Fontsource id. Awaited so the cover is drawn in it.
// The text is every character the deck uses: a CJK font is fetched subset by subset, and
// without this the first slide to show a glyph waits for it. Keep the string in step with
// the copy as you write.
await font("ibm-plex-sans-jp", {
  text: "Title Subtitle What you want to say First point Second point",
});

const Intro = slide({ path: "intro" }, () => (
  <Cover title="Title" byline="Subtitle" align="center" />
));

const Content = slide({ path: "content" }, () => (
  <Pad>
    <h2>What you want to say</h2>
    <ul>
      <Step>
        <li>First point</li>
      </Step>
      <Step>
        <li>Second point</li>
      </Step>
    </ul>
  </Pad>
));

// The order here is the order they are shown in.
deck([Intro, Content]);
