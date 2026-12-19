// What the terminal writes when the shell of a pane ends: the line that says so, and before it what
// puts the screen back in order after a program that drew its own interface (an agent, an editor)
// was ended in the middle of it.

/** What the terminal shows at the moment the shell ends. */
export interface ScreenAtExit {
  /** True while the program had the alternate screen (a full-screen program). */
  alternate: boolean;
  /** Column of the cursor, from 0. */
  cursorX: number;
  /** The text of the rows of the screen under the row of the cursor, top first. */
  linesBelowCursor: readonly string[];
}

const ESC = "\u001b";

/**
 * Modes a program turns on and leaves on when it is ended abruptly: the text style, a hidden cursor
 * and the mouse reports (with them on, a drag selects nothing, because the mouse goes to a program
 * that is gone).
 */
const RESET_MODES = [
  `${ESC}[0m`,
  `${ESC}[?25h`,
  `${ESC}[?1000l`,
  `${ESC}[?1002l`,
  `${ESC}[?1003l`,
  `${ESC}[?1006l`,
].join("");

/**
 * The text to write when the shell ends with `code`:
 *
 * - a full-screen program is taken off its alternate screen, so the output from before it shows;
 * - text under the row of the cursor is what a program drew below the line it was editing (a
 *   prompt box, a status line): it is erased from the row of the cursor down, so the line about the
 *   end does not land in the middle of an interface nobody can use any more;
 * - otherwise the line starts on a new row when the cursor is not at the start of one, so nothing
 *   the program printed is erased.
 */
export function exitScreenText(screen: ScreenAtExit, code: number): string {
  let text = RESET_MODES;
  if (screen.alternate) {
    text += `${ESC}[?1049l\r\n`;
  } else if (screen.linesBelowCursor.some((line) => line.trim() !== "")) {
    text += `\r${ESC}[J`;
  } else if (screen.cursorX > 0) {
    text += "\r\n";
  }
  return `${text}[Process exited with code ${code}]\r\n`;
}
