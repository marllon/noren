import { describe, expect, it } from "vitest";
import { exitScreenText } from "./exit-screen";

// The text written when the shell of a pane ends: the line about the end, and what it does first to
// the screen a program may have left behind.

const ESC = "\u001b";
const plain = { alternate: false, cursorX: 0, linesBelowCursor: ["", "  "] };

describe("exitScreenText", () => {
  it("ends with the line about the end, with the code", () => {
    expect(exitScreenText(plain, 0).endsWith("[Process exited with code 0]\r\n")).toBe(true);
    expect(exitScreenText(plain, 1).endsWith("[Process exited with code 1]\r\n")).toBe(true);
  });

  it("turns off the style, the hidden cursor and the mouse reports a program left on", () => {
    const text = exitScreenText(plain, 0);
    for (const mode of ["[0m", "[?25h", "[?1000l", "[?1002l", "[?1003l", "[?1006l"]) {
      expect(text).toContain(`${ESC}${mode}`);
    }
  });

  it("erases nothing after a shell that ended at the start of a row", () => {
    const text = exitScreenText(plain, 0);
    expect(text).not.toContain(`${ESC}[J`);
    expect(text).not.toContain(`${ESC}[?1049l`);
    expect(text.endsWith(`${ESC}[?1006l[Process exited with code 0]\r\n`)).toBe(true);
  });

  it("starts a new row after text on the row of the cursor, and keeps that text", () => {
    const text = exitScreenText({ ...plain, cursorX: 3 }, 2);
    expect(text).not.toContain(`${ESC}[J`);
    expect(text.endsWith("\r\n[Process exited with code 2]\r\n")).toBe(true);
  });

  it("erases from the row of the cursor down what a program drew under it", () => {
    const screen = {
      alternate: false,
      cursorX: 2,
      linesBelowCursor: ["", "  model high · ~/work", "  ? for shortcuts"],
    };
    expect(exitScreenText(screen, 1).endsWith(`\r${ESC}[J[Process exited with code 1]\r\n`)).toBe(
      true,
    );
  });

  it("takes a full-screen program off the alternate screen", () => {
    const text = exitScreenText({ alternate: true, cursorX: 5, linesBelowCursor: ["status"] }, 1);
    expect(text).toContain(`${ESC}[?1049l\r\n`);
    expect(text).not.toContain(`${ESC}[J`);
  });
});
