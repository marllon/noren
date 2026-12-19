import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { setLanguage } from "./i18n";
import { PaneEnded } from "./PaneEnded";

// The bar of a terminal pane whose shell ended, rendered to markup: what it says, with and without
// the code, and its two buttons, in both languages.

afterEach(() => setLanguage("en"));

const nothing = (): undefined => undefined;
const bar = (code: number | undefined) =>
  renderToStaticMarkup(<PaneEnded code={code} onRestart={nothing} onClose={nothing} />);

describe("PaneEnded", () => {
  it("says the shell ended, with its code, and offers a new shell or closing the pane", () => {
    const html = bar(1);
    expect(html).toContain('role="status"');
    expect(html).toContain("The shell ended with code 1.");
    expect(html).toContain('data-nr-part="pane-ended-restart"');
    expect(html).toContain(">Open again<");
    expect(html).toContain(">Close pane<");
  });

  it("says only that it ended when the code is not known", () => {
    expect(bar(undefined)).toContain("The shell ended.");
  });

  it("speaks Portuguese", () => {
    setLanguage("pt-BR");
    const html = bar(0);
    expect(html).toContain("O shell terminou com o código 0.");
    expect(html).toContain(">Abrir de novo<");
    expect(html).toContain(">Fechar painel<");
  });
});
