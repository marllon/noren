import { describe, expect, it } from "vitest";
import { createDefaultWorkspace } from "./default-workspace";
import { createBrowserPane } from "./factories";
import { createSequentialIds } from "./ids";
import { reduce } from "./reducer";
import { layoutPanes } from "./sessions";
import { applyChecked, testContext } from "./test-helpers";
import type { Item, Pane, Workspace } from "./types";

// `pane/restart`: a terminal pane whose shell ended is put back with a new id, so its view starts a
// new shell in the same place, with the same folder, profile and name.

function firstItem(ws: Workspace): Item {
  const item = Object.values(ws.spaces[0]?.items ?? {})[0];
  if (!item) throw new Error("the workspace has no item");
  return item;
}

/** The default workspace with its only tab split in two; the first pane is `change`d. */
function twoPanes(change: (pane: Pane) => Pane): Workspace {
  const base = createDefaultWorkspace({ newId: createSequentialIds("d") });
  const space = base.spaces[0];
  const item = firstItem(base);
  const first = layoutPanes(item.layout)[0];
  if (!space || !first) throw new Error("the default workspace has no pane");
  const ended = change({ ...first, id: "pa", sessionId: "7" });
  const other: Pane = { ...first, id: "pb", sessionId: "8", status: "idle" };
  const next: Item = {
    ...item,
    layout: {
      kind: "split",
      dir: "row",
      sizes: [50, 50],
      children: [
        { kind: "pane", pane: ended },
        { kind: "pane", pane: other },
      ],
    },
    focusedPaneId: "pb",
  };
  return { ...base, spaces: [{ ...space, items: { [item.id]: next } }, ...base.spaces.slice(1)] };
}

const exited = (pane: Pane): Pane => ({
  ...pane,
  status: "exited",
  exitCode: 1,
  cwd: "/work/app",
  shellCwd: "/work/app/src",
  name: "Agent",
  title: "old title",
  lastCommand: { text: "agent resume", exitCode: 1 },
  scrollbackRef: "pa.txt",
});

describe("pane/restart", () => {
  it("puts a fresh terminal pane in the place of one whose shell ended, focused", () => {
    const ws = twoPanes(exited);
    const itemId = firstItem(ws).id;
    const next = applyChecked(ws, { type: "pane/restart", itemId, paneId: "pa" });
    const item = firstItem(next);
    const [fresh, other] = layoutPanes(item.layout);
    expect(fresh?.id).not.toBe("pa");
    expect(other?.id).toBe("pb");
    expect(item.focusedPaneId).toBe(fresh?.id);
    expect(fresh).toEqual({
      id: fresh?.id,
      type: "terminal",
      profileId: layoutPanes(firstItem(ws).layout)[0]?.profileId,
      cwd: "/work/app",
      status: "idle",
      unread: false,
      bell: false,
      name: "Agent",
    });
  });

  it("moves the zoom to the new pane when the old one had it", () => {
    const ws = twoPanes(exited);
    const itemId = firstItem(ws).id;
    const zoomed = applyChecked(ws, { type: "pane/zoom", itemId, paneId: "pa" });
    expect(firstItem(zoomed).zoomedPaneId).toBe("pa");
    const next = applyChecked(zoomed, { type: "pane/restart", itemId, paneId: "pa" });
    expect(firstItem(next).zoomedPaneId).toBe(firstItem(next).focusedPaneId);
    expect(firstItem(next).zoomedPaneId).not.toBe("pa");
  });

  it("changes nothing for a live shell, a pane that is not a terminal or an unknown pane", () => {
    const { ctx } = testContext();
    const live = twoPanes((pane) => pane);
    const itemId = firstItem(live).id;
    expect(reduce(live, { type: "pane/restart", itemId, paneId: "pa" }, ctx)).toBe(live);
    expect(reduce(live, { type: "pane/restart", itemId, paneId: "nope" }, ctx)).toBe(live);
    expect(reduce(live, { type: "pane/restart", itemId: "nope", paneId: "pa" }, ctx)).toBe(live);
    const browser = twoPanes((pane) => ({
      ...createBrowserPane(pane.id, "https://example.com/"),
      status: "exited",
    }));
    expect(reduce(browser, { type: "pane/restart", itemId, paneId: "pa" }, ctx)).toBe(browser);
  });
});
