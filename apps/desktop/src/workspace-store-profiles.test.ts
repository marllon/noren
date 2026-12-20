import {
  FakeBackend,
  createSequentialIds,
  layoutPanes,
  liveSessionIds,
  restoreWorkspace,
} from "@noren/model";
import type { Pane } from "@noren/model";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { activeSpaceOf, createWorkspaceStore, spaceItemIds } from "./workspace-store";

// The profile of a tab: the one a new tab of the space starts with (set in the space dialog), the
// one named for a new tab (the profile menu next to "New tab"), and another one for a pane that is
// opened again (`pane/reopen`), whose old shell ends.

const clock = { now: () => 1000 };

async function openStore(backend: FakeBackend) {
  const newId = createSequentialIds("n");
  const restored = await restoreWorkspace(backend, { defaults: { newId, clock } });
  return createWorkspaceStore({ backend, workspace: restored.workspace, newId, clock });
}

type Store = Awaited<ReturnType<typeof openStore>>;

/** The only pane of the newest tab of the active space. */
function newestPane(store: Store): Pane {
  const space = activeSpaceOf(store.getState().workspace);
  const id = spaceItemIds(space).at(-1);
  const item = id === undefined ? undefined : space.items[id];
  const pane = item && layoutPanes(item.layout)[0];
  if (!pane) throw new Error("no pane");
  return pane;
}

describe("the profile of a tab", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("a space edited to a profile starts its new tabs with it, and blank takes it back", async () => {
    const store = await openStore(new FakeBackend());
    const spaceId = store.getState().workspace.activeSpaceId;

    store.getState().editSpace(spaceId, { profileId: "agent-cli" });
    expect(activeSpaceOf(store.getState().workspace).defaults.profileId).toBe("agent-cli");
    store.getState().newTab();
    expect(newestPane(store).profileId).toBe("agent-cli");

    store.getState().editSpace(spaceId, { profileId: "" });
    expect(activeSpaceOf(store.getState().workspace).defaults.profileId).toBeUndefined();
    store.getState().newTab();
    expect(newestPane(store).profileId).toBe("default");
  });

  it("a profile named for the new tab wins over the one of the space", async () => {
    const store = await openStore(new FakeBackend());
    const spaceId = store.getState().workspace.activeSpaceId;
    store.getState().editSpace(spaceId, { profileId: "agent-cli" });

    store.getState().newTab({ profileId: "cmd" });

    expect(newestPane(store).profileId).toBe("cmd");
  });

  it("opening a pane again as another profile ends its shell and keeps the place", async () => {
    const backend = new FakeBackend();
    const store = await openStore(backend);
    const space = activeSpaceOf(store.getState().workspace);
    const itemId = spaceItemIds(space)[0];
    const item = itemId === undefined ? undefined : space.items[itemId];
    const old = item && layoutPanes(item.layout)[0];
    if (!item || !old?.sessionId) throw new Error("no pane with a session");

    store.getState().dispatch({
      type: "pane/reopen",
      itemId: item.id,
      paneId: old.id,
      profileId: "agent-cli",
    });

    const after = activeSpaceOf(store.getState().workspace).items[item.id];
    const fresh = after && layoutPanes(after.layout)[0];
    expect(fresh?.id).not.toBe(old.id);
    expect(fresh?.profileId).toBe("agent-cli");
    expect(fresh?.sessionId).toBeUndefined();
    expect(after?.focusedPaneId).toBe(fresh?.id);
    expect(liveSessionIds(store.getState().workspace).has(old.sessionId)).toBe(false);
    expect(backend.callsTo("kill").map((call) => call.args[0])).toEqual([Number(old.sessionId)]);
  });
});
