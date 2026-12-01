// The Lite gallery page: every Lite Kit component and Lite Terminal state in
// OTTY Dark and OTTY Light, each item captioned with its Rust original, to
// compare with `cargo run -p otty-ui-kit --example gallery` in the otty
// checkout. Sections are the modules of sections/ (see README.md).
import { Fragment, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../src/generated/tokens.css";
import "../src/kit/fonts.css";
import "./gallery.css";
import "./page.css";
import { sections } from "./sections";

// Each column takes its theme from the element scopes of tokens.css
// (`[data-theme="dark"]:not(:root)`, `[data-theme="light"]:not(:root)`).
const themes = [
  { id: "dark", name: "OTTY Dark" },
  { id: "light", name: "OTTY Light" },
] as const;

function Gallery() {
  return (
    <>
      <header className="gallery-header">
        <h1>OTTY Lite gallery</h1>
        <p>
          Every Lite Kit component and Lite Terminal state. Each section is drawn twice: in OTTY Dark on the left and
          in OTTY Light on the right (under it for the 1200 px window and views), each column taking its theme from
          the <code>[data-theme]</code> element scopes of the Kit Tokens. Under each item are the Rust item and its
          file in the otty checkout, to compare with <code>cargo run -p otty-ui-kit --example gallery</code>.
        </p>
        <nav className="gallery-toc" aria-label="Sections">
          <ol>
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`}>{section.title}</a>
              </li>
            ))}
          </ol>
        </nav>
      </header>
      <main>
        {sections.map(({ id, title, components, wide, Section }) => (
          <section className="gallery-section" id={id} key={id} data-gallery-section={id}>
            <h2>
              <a href={`#${id}`}>{title}</a>
            </h2>
            <p className="gallery-section__components">
              {components.map((name, index) => (
                <Fragment key={name}>
                  {index > 0 ? ", " : ""}
                  <code>{name}</code>
                </Fragment>
              ))}
            </p>
            <div className={wide ? "gallery-themes gallery-themes--wide" : "gallery-themes"}>
              {themes.map((theme) => (
                <div className="gallery-theme otl-root" data-theme={theme.id} data-gallery-theme={theme.id} key={theme.id}>
                  <h3 className="gallery-theme__name">{theme.name}</h3>
                  <Section />
                </div>
              ))}
            </div>
          </section>
        ))}
      </main>
    </>
  );
}

createRoot(document.getElementById("gallery")!).render(
  <StrictMode>
    <Gallery />
  </StrictMode>,
);
