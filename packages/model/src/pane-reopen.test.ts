import { describe, expect, it } from "vitest";
import { createDefaultWorkspace } from "./default-workspace";
import { createBrowserPane } from "./factories";
import { createSequentialIds } from "./ids";
import { reduce } from "./reducer";
import { layoutPanes, liveSessionIds } from "./sessions";
import { applyChecked, testContext } from "./test-helpers";
import type { Item, Pane, Workspace } from "./types";

// `pane/reopen`: a terminal pane, running or not, is put back with a new id and another profile, so
// its view starts a shell of that profile in the same place, with the same folder and name.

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
  const changed = change({
    ...first,
    id: "pa",
    sessionId: "7",
    status: "running",
    cwd: "/work/app",
    shellCwd: "/work/app/src",
    name: "Agent",
    title: "old title",
    lastCommand: { text: "agent resume" },
    scrollbackRef: "pa.txt",
  });
  const other: Pane = { ...first, id: "pb", sessionId: "8", status: "idle" };
  const next: Item = {
    ...item,
    layout: {
      kind: "split",
      dir: "row",
      sizes: [50, 50],
      children: [
        { kind: "pane", pane: changed },
        { kind: "pane", pane: other },
      ],
    },
    focusedPaneId: "pb",
  };
  return { ...base, spaces: [{ ...space, items: { [item.id]: next } }, ...base.spaces.slice(1)] };
}

describe("pane/reopen", () => {
  it("puts a fresh terminal pane of the other profile in the place of a running one, focused", () => {
    const ws = twoPanes((pane) => pane);
    const itemId = firstItem(ws).id;
    const next = applyChecked(ws, {
      type: "pane/reopen",
      itemId,
      paneId: "pa",
      profileId: "agent-cli",
    });
    const item = firstItem(next);
    const [fresh, other] = layoutPanes(item.layout);
    expect(fresh?.id).not.toBe("pa");
    expect(other?.id).toBe("pb");
    expect(item.focusedPaneId).toBe(fresh?.id);
    expect(fresh).toEqual({
      id: fresh?.id,
      type: "terminal",
      profileId: "agent-cli",
      cwd: "/work/app",
      status: "idle",
      unread: false,
      bell: false,
      name: "Agent",
    });
  });

  it("lets go of the shell the pane had and keeps the other pane's", () => {
    const ws = twoPanes((pane) => pane);
    const itemId = firstItem(ws).id;
    const next = applyChecked(ws, { type: "pane/reopen", itemId, paneId: "pa", profileId: "cmd" });
    const live = liveSessionIds(next);
    expect(live.has("7")).toBe(false);
    expect(live.has("8")).toBe(true);
  });

  it("opens a pane whose shell ended too, with the same profile when that is the one asked for", () => {
    const ws = twoPanes((pane) => ({ ...pane, status: "exited", exitCode: 1 }));
    const itemId = firstItem(ws).id;
    const profileId = layoutPanes(firstItem(ws).layout)[0]?.profileId ?? "";
    const next = applyChecked(ws, { type: "pane/reopen", itemId, paneId: "pa", profileId });
    const fresh = layoutPanes(firstItem(next).layout)[0];
    expect(fresh?.id).not.toBe("pa");
    expect(fresh?.status).toBe("idle");
    expect(fresh?.profileId).toBe(profileId);
  });

  it("moves the zoom to the new pane when the old one had it", () => {
    const ws = twoPanes((pane) => pane);
    const itemId = firstItem(ws).id;
    const zoomed = applyChecked(ws, { type: "pane/zoom", itemId, paneId: "pa" });
    const next = applyChecked(zoomed, {
      type: "pane/reopen",
      itemId,
      paneId: "pa",
      profileId: "cmd",
    });
    expect(firstItem(next).zoomedPaneId).toBe(firstItem(next).focusedPaneId);
    expect(firstItem(next).zoomedPaneId).not.toBe("pa");
  });

  it("changes nothing for a blank profile, a pane that is not a terminal or an unknown pane", () => {
    const { ctx } = testContext();
    const ws = twoPanes((pane) => pane);
    const itemId = firstItem(ws).id;
    for (const profileId of ["", "   "]) {
      expect(reduce(ws, { type: "pane/reopen", itemId, paneId: "pa", profileId }, ctx)).toBe(ws);
    }
    const reopen = (paneId: string, item = itemId) =>
      ({ type: "pane/reopen", itemId: item, paneId, profileId: "cmd" }) as const;
    expect(reduce(ws, reopen("nope"), ctx)).toBe(ws);
    expect(reduce(ws, reopen("pa", "nope"), ctx)).toBe(ws);
    const browser = twoPanes((pane) => createBrowserPane(pane.id, "https://example.com/"));
    expect(reduce(browser, reopen("pa"), ctx)).toBe(browser);
  });
});
