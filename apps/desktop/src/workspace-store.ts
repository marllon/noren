import {
  DEFAULT_PROFILE_ID,
  StateWriter,
  destinationOfNewTab,
  isPaneVisible,
  lastUnread,
  layoutPanes,
  liveSessionIds,
  mainWindowSpaces,
  planOpenLiveEntry,
  reduce,
  spaceSessionEnv,
  treeGroups,
  treeItemIds,
} from "@noren/model";
import type {
  Action,
  Backend,
  Clock,
  IdGenerator,
  Id,
  Item,
  LayoutNode,
  LiveEntry,
  NewTabRouting,
  SystemNotificationEvent,
  Pane,
  PaneAttentionEvent,
  PaneCommandEvent,
  PaneLocation,
  Space,
  SystemNotifier,
  Workspace,
} from "@noren/model";
import { createStore } from "zustand/vanilla";
import { autoTitleAction } from "./auto-title";
import { speakingPane } from "./pane-info";
import type { StoreApi } from "zustand/vanilla";

/** What the new-space dialog collects. A missing field leaves the default of the model. */
export interface NewSpaceInput {
  name: string;
  icon?: string;
  color?: string;
  profileId?: string;
  cwd?: string;
  env?: Record<string, string>;
  gitIdentity?: GitIdentity;
}

/** Name and email git records as author and committer. */
export interface GitIdentity {
  name: string;
  email: string;
}

/**
 * What the edit-space dialog changes. A missing field stays as it is. A blank `cwd` clears the
 * start folder and `env`, when given, replaces the whole environment. A `gitIdentity` with a blank
 * name and a blank email clears the identity.
 */
export interface SpaceEdit {
  name?: string;
  icon?: string;
  color?: string;
  /** The profile of the new tabs of the space; blank means the default of the computer. */
  profileId?: string;
  cwd?: string;
  env?: Record<string, string>;
  gitIdentity?: GitIdentity;
}

/** What a new tab can name; what is left out comes from the space. */
export interface NewTabOptions {
  profileId?: string;
  cwd?: string;
}

/** How to start the shell of a pane: its own settings first, then the defaults of its space. */
export interface SessionStartOptions {
  profileId?: string;
  cwd?: string;
  env?: Record<string, string>;
}

export interface WorkspaceState {
  workspace: Workspace;
  /** Panes whose shell could not start at restore; they have no session. */
  failedPaneIds: Id[];
  /** Runs an action through the reducer, schedules the save and ends the sessions it dropped. */
  dispatch(action: Action): void;
  /**
   * Makes a new tab and activates it. It goes where the first rule of `routing.rules` that matches
   * its folder and profile says (a space, and a group in it); without rules or a match, to the
   * active space. A space that is not the active one becomes it. It starts with the profile and
   * folder of its space unless the options name others.
   */
  newTab(options?: NewTabOptions): void;
  /**
   * Makes a new tab in the active space around a session that is already running (a terminal
   * opened in the quick window), activates it and returns its id. The tab holds the session; no
   * shell is started. It stands for the default profile, which is what the quick window starts.
   * Returns `undefined`, changing nothing, when a pane already holds the session.
   */
  adoptSession(sessionId: Id): Id | undefined;
  /** Makes a space (active) with its first tab, which starts with the defaults of the space. */
  createSpace(input: NewSpaceInput): void;
  /** Renames, recolors, re-icons or changes the defaults of a space; unknown ids change nothing. */
  editSpace(spaceId: Id, edit: SpaceEdit): void;
  /**
   * Deletes a space: its tabs close, their sessions end and another space becomes active. The last
   * space is never deleted. Returns whether the space was deleted.
   */
  deleteSpace(spaceId: Id): boolean;
  /** Moves a space to a zero-based position of the switcher (clamped); unknown ids change nothing. */
  moveSpace(spaceId: Id, index: number): void;
  /** Shows another space; unknown ids change nothing. */
  activateSpace(spaceId: Id): void;
  /** Shows the space at a zero-based position of the switcher; out of range changes nothing. */
  activateSpaceAt(index: number): void;
  /** Activates a tab of the active space (saved with the workspace). */
  activateItem(itemId: Id): void;
  /**
   * Makes a group of tree items of the active space, taking the place of the first one. Returns the
   * id of the new group, or `undefined` when the items cannot be grouped (nothing changes then).
   */
  groupItems(itemIds: readonly Id[], name: string): Id | undefined;
  /** Closes tabs of the active space; the neighbor rule of the model picks the next active one. */
  closeItems(itemIds: readonly Id[]): void;
  /**
   * Closes every tab of the active space except `keepIds` and the pinned ones. The first kept tab
   * becomes the active one before the others go.
   */
  closeOthers(keepIds: readonly Id[]): void;
  /**
   * Opens an entry of a live group (NOR-F17-04a): shows the tab of the group that already stands for
   * the entry (`Item.liveKey`), or makes one in the group with the folder of the entry and hands its
   * command to `onStartCommand` when the shell starts. It never goes through the routing rules.
   * A group that is gone or not live, and a key with no tab and no entry, change nothing.
   */
  openLiveEntry(groupId: Id, key: string): void;
  /** Records the session the view started for a pane. Not saved: sessions die with the process. */
  attachSession(paneId: Id, sessionId: Id): void;
  /**
   * Records the outcome of the shell of a pane the restore left for later (`PendingPane.start`): its
   * session, or none and the status `exited` (it could not start, and is listed in `failedPaneIds`
   * from then on), and the folder it ended up in (the restore falls back to the default when the
   * folder of the pane is gone). The pane may have closed meanwhile: the session is then ended.
   * Several panes at once make one change of the state, so the interface draws once for them.
   */
  settlePanes(settled: readonly { paneId: Id; started: Pane }[]): void;
  /**
   * Records where the shell of a pane is (its folder and git branch, as the shell reported them; no
   * folder keeps the pane's own). The pane may have moved to another tab since the report started;
   * it is found by its id. A pane that is gone, or a location the pane already has, changes nothing.
   */
  setPaneLocation(paneId: Id, location: PaneLocation): void;
  /**
   * Records the folder the shell of a pane reported, the moment it reports it (`Pane.shellCwd`), so the
   * tab is named after it even while the folder is the one the shell started in. Found by the id of the
   * pane; a pane that is gone, or a folder it already has, changes nothing.
   */
  setPaneFolder(paneId: Id, cwd: string): void;
  /**
   * Records the title the program of a pane set for the terminal (`Pane.title`; blank takes it away).
   * Found by the id of the pane; a pane that is gone, or a title it already has, changes nothing.
   */
  setPaneTitle(paneId: Id, title: string): void;
  /**
   * Records that the command of a pane started or ended (see `PaneCommandEvent`). Like
   * `setPaneLocation`, the pane is found by its id and a report that changes nothing changes nothing.
   */
  setPaneCommand(paneId: Id, event: PaneCommandEvent): void;
  /**
   * Records that the program of a pane asked for attention (a bell, or a notification): the pane
   * is marked unread unless it is on screen. The pane is found by its id; a pane that is gone
   * changes nothing.
   */
  notifyPane(paneId: Id, event: PaneAttentionEvent): void;
  /**
   * Shows the pane that became unread last: its space, its tab and the pane itself, which reads
   * it. Returns whether there was one; nothing unread changes nothing.
   */
  showLastUnread(): boolean;
  /** Writes the pending state now (window closing). */
  flush(): Promise<void>;
}

export type WorkspaceStore = StoreApi<WorkspaceState>;

export interface WorkspaceStoreOptions {
  /**
   * `saveState` for the default writer, `kill` for the sessions an action drops and `onExit` to
   * mark the pane of a shell that ended.
   */
  backend: Pick<Backend, "saveState" | "kill" | "onExit">;
  workspace: Workspace;
  failedPaneIds?: Id[];
  /** Defaults to a `StateWriter` on `backend` with the 500 ms debounce. */
  writer?: StateWriter;
  /** Must be unique across runs (the default is `crypto.randomUUID`). */
  newId?: IdGenerator;
  clock?: Pick<Clock, "now">;
  /** The home folder, so the automatic title of a tab in it is `~`. */
  home?: string;
  /**
   * The most panes one tab may hold, or the function that tells it now: the app hands the setting
   * `terminal.maxPanes`, asked at every action so a change in the settings counts at once. The
   * default of the model (`DEFAULT_MAX_PANES`) when left out.
   */
  maxPanes?: number | (() => number);
  /**
   * Asks the system to notify the user of what happens in panes the user is not looking at (a
   * bell, a notification of a program, a long command that ended). Without it, nothing is sent.
   */
  notifier?: SystemNotifier;
  /**
   * The routing rules for the new tabs (NOR-F17-03c), asked at every `newTab` so a change in the
   * settings counts at once. Without it, or when it throws or answers no rules, a new tab goes to
   * the active space.
   */
  routing?: () => NewTabRouting | undefined;
  /** The entries a live group lists now (`LiveGroups.entries`); without it, none. */
  liveEntries?: (groupId: Id) => readonly LiveEntry[];
  /**
   * The command of a live entry, for the shell of the tab `openLiveEntry` made: called once, when
   * the view has started the session of the pane. The app types it when the shell is ready.
   */
  onStartCommand?: (paneId: Id, sessionId: Id, command: string) => void;
  onError?(error: unknown): void;
}

/** Ids of the items of a space in sidebar order: pinned first, then the tree. */
export function spaceItemIds(space: Space): Id[] {
  return [...space.pinned, ...treeItemIds(space.tree)];
}

/**
 * The options for the shell of `pane`: profile, folder and environment of the pane, falling back
 * to the defaults of `space`. The default profile is left out so the backend picks it.
 */
export function sessionStartOptions(space: Space, pane: Pane): SessionStartOptions {
  const cwd = pane.cwd ?? space.defaults.cwd;
  const env = spaceSessionEnv(space);
  return {
    ...(pane.profileId !== DEFAULT_PROFILE_ID ? { profileId: pane.profileId } : {}),
    ...(cwd !== undefined ? { cwd } : {}),
    ...(Object.keys(env).length > 0 ? { env } : {}),
  };
}

/** The space the user is looking at. */
export function activeSpaceOf(ws: Workspace): Space {
  const space = ws.spaces.find((s) => s.id === ws.activeSpaceId) ?? ws.spaces[0];
  if (!space) throw new Error("the workspace has no space");
  return space;
}

/**
 * The tab of the active space that shows in the content area; `undefined` for an empty space. It is
 * the space's `activeItemId`; a space that holds none (a hand-edited file) shows its first tab.
 */
export function activeItemIdOf(state: Pick<WorkspaceState, "workspace">): Id | undefined {
  return itemShownIn(activeSpaceOf(state.workspace));
}

/** The tab a space shows (or would show) in the content area, whether or not the space is active. */
export function itemShownIn(space: Space): Id | undefined {
  const chosen = space.activeItemId;
  if (chosen !== undefined && space.items[chosen] !== undefined) return chosen;
  return spaceItemIds(space)[0];
}

/** The item and pane that hold a session, among the open items; `undefined` when none does. */
function findPaneBySession(ws: Workspace, sessionId: Id): { itemId: Id; paneId: Id } | undefined {
  for (const space of ws.spaces) {
    for (const item of Object.values(space.items)) {
      const pane = layoutPanes(item.layout).find((p) => p.sessionId === sessionId);
      if (pane) return { itemId: item.id, paneId: pane.id };
    }
  }
  return undefined;
}

function findItem(ws: Workspace, itemId: Id): Item | undefined {
  for (const space of ws.spaces) {
    const item = space.items[itemId];
    if (item) return item;
  }
  return undefined;
}

/** The item that holds a pane, among the open items; `undefined` when none does. */
function findItemOfPane(ws: Workspace, paneId: Id): Id | undefined {
  for (const space of ws.spaces) {
    for (const item of Object.values(space.items)) {
      if (layoutPanes(item.layout).some((p) => p.id === paneId)) return item.id;
    }
  }
  return undefined;
}

/** The space and item that hold a pane, among the open items; `undefined` when none does. */
function locatePane(ws: Workspace, paneId: Id): { spaceId: Id; item: Item } | undefined {
  for (const space of ws.spaces) {
    for (const item of Object.values(space.items)) {
      if (layoutPanes(item.layout).some((p) => p.id === paneId)) return { spaceId: space.id, item };
    }
  }
  return undefined;
}

/**
 * Copy of the layout with the session set on the pane; the same object when the pane is absent. A
 * browser pane has no shell, so it never takes a session (the caller ends the one that was offered).
 */
function withSession(layout: LayoutNode, paneId: Id, sessionId: Id): LayoutNode {
  if (layout.kind === "pane") {
    return layout.pane.id === paneId && layout.pane.type === "terminal"
      ? { kind: "pane", pane: { ...layout.pane, sessionId } }
      : layout;
  }
  const children = layout.children.map((child) => withSession(child, paneId, sessionId));
  return children.some((child, index) => child !== layout.children[index])
    ? { ...layout, children }
    : layout;
}

/**
 * Copy of the layout with the outcome of the late start of a shell on the pane (its session, status
 * and folder; the rest of the pane stays); the same object when the pane is absent.
 */
function withStart(layout: LayoutNode, paneId: Id, started: Pane): LayoutNode {
  if (layout.kind === "pane") {
    if (layout.pane.id !== paneId || layout.pane.type !== "terminal") return layout;
    const pane = { ...layout.pane, status: started.status };
    if (started.sessionId !== undefined) pane.sessionId = started.sessionId;
    else delete pane.sessionId;
    if (started.cwd !== undefined) pane.cwd = started.cwd;
    else delete pane.cwd;
    return { kind: "pane", pane };
  }
  const children = layout.children.map((child) => withStart(child, paneId, started));
  return children.some((child, index) => child !== layout.children[index])
    ? { ...layout, children }
    : layout;
}

function settleInWorkspace(ws: Workspace, paneId: Id, started: Pane): Workspace {
  let changed = false;
  const spaces = ws.spaces.map((space) => {
    const items: Record<Id, Item> = {};
    for (const [id, item] of Object.entries(space.items)) {
      const layout = withStart(item.layout, paneId, started);
      if (layout !== item.layout) changed = true;
      items[id] = layout === item.layout ? item : { ...item, layout };
    }
    return { ...space, items };
  });
  return changed ? { ...ws, spaces } : ws;
}

function attachToWorkspace(ws: Workspace, paneId: Id, sessionId: Id): Workspace {
  let changed = false;
  const spaces = ws.spaces.map((space) => {
    const items: Record<Id, Item> = {};
    for (const [id, item] of Object.entries(space.items)) {
      const layout = withSession(item.layout, paneId, sessionId);
      if (layout !== item.layout) changed = true;
      items[id] = layout === item.layout ? item : { ...item, layout };
    }
    return { ...space, items };
  });
  return changed ? { ...ws, spaces } : ws;
}

/** The state of the interface: a thin Zustand store over the pure reducer of `@noren/model`. */
export function createWorkspaceStore(options: WorkspaceStoreOptions): WorkspaceStore {
  const { backend } = options;
  const onError = options.onError ?? (() => undefined);
  const writer = options.writer ?? new StateWriter({ backend, onError });
  const newId = options.newId ?? (() => crypto.randomUUID());
  const clock = options.clock ?? { now: () => Date.now() };
  const { maxPanes } = options;
  /** What the reducer is given for one action: the limit of panes is read when the action runs. */
  const contextNow = () => {
    const most = typeof maxPanes === "function" ? maxPanes() : maxPanes;
    return { newId, clock, ...(most !== undefined ? { maxPanes: most } : {}) };
  };

  const kill = (sessionId: Id) => {
    backend.kill(Number(sessionId)).catch(() => undefined);
  };

  /** The command of each pane `openLiveEntry` made, until its shell starts. Not saved. */
  const startCommands = new Map<Id, string>();

  return createStore<WorkspaceState>()((set, get) => {
    /** Gives the tab the title its pane asks for (the running program, else the folder). */
    const retitle = (itemId: Id) => {
      const item = findItem(get().workspace, itemId);
      const action = item && autoTitleAction(item, options.home);
      if (action) get().dispatch(action);
    };

    /**
     * Tells the notifier what happened in a pane. Where the pane is and what its tab is called are
     * read when the notifier decides (it first asks if the window has the focus), not now.
     */
    const reportToSystem = (paneId: Id, event: SystemNotificationEvent) => {
      const { notifier } = options;
      if (notifier === undefined) return;
      void notifier.report(event, {
        paneId,
        paneVisible: () => {
          const found = locatePane(get().workspace, paneId);
          return (
            found !== undefined &&
            isPaneVisible(get().workspace, found.spaceId, found.item.id, paneId)
          );
        },
        tabTitle: () => locatePane(get().workspace, paneId)?.item.title,
      });
    };

    // The store lives as long as the window, so this subscription is never released.
    backend.onExit((exit) => {
      const found = findPaneBySession(get().workspace, String(exit.id));
      if (!found) return;
      get().dispatch({ type: "pane/set-status", ...found, status: "exited", exitCode: exit.code });
    });

    return {
      workspace: options.workspace,
      failedPaneIds: options.failedPaneIds ?? [],

      dispatch(action) {
        const before = get().workspace;
        const after = reduce(before, action, contextNow());
        if (after === before) return;
        set({ workspace: after });
        writer.schedule(after);
        const alive = liveSessionIds(after);
        for (const sessionId of liveSessionIds(before)) {
          if (!alive.has(sessionId)) kill(sessionId);
        }
        // A title the user cleared goes back to what the shell asks for, without waiting for it.
        if (action.type === "item/rename" && (action.source ?? "user") === "user") {
          retitle(action.itemId);
        }
        // A tab left with a preview or a diff pane for all that it has to say (its shell pane was
        // closed or taken out) has no shell to rename it, so it is named after the file or the folder now.
        if (action.type === "pane/close" || action.type === "pane/detach") {
          const ids = [action.itemId];
          const moved = action.type === "pane/detach" ? findItemOfPane(after, action.paneId) : "";
          if (moved !== undefined && moved !== "") ids.push(moved);
          for (const id of ids) {
            const item = findItem(after, id);
            const speaking = item && speakingPane(item)?.type;
            if (speaking === "preview" || speaking === "diff") retitle(id);
          }
        }
      },

      newTab(request = {}) {
        const before = get().workspace;
        const destination = destinationOfNewTab(
          before,
          { cwd: request.cwd, profileId: request.profileId },
          options.routing,
        );
        const inActive = destination.spaceId === before.activeSpaceId;
        get().dispatch({
          type: "item/create",
          ...(!inActive ? { spaceId: destination.spaceId } : {}),
          ...(destination.groupId !== undefined
            ? { placement: { to: "tree" as const, groupId: destination.groupId } }
            : {}),
          ...(request.profileId !== undefined ? { profileId: request.profileId } : {}),
          ...(request.cwd !== undefined ? { cwd: request.cwd } : {}),
        });
        // The tab was made in a space the person is not looking at: show it (a space another
        // window shows stays there, and the tab is in it). Nothing made, nothing to show.
        if (!inActive && get().workspace !== before) {
          get().dispatch({ type: "space/activate", spaceId: destination.spaceId });
        }
      },

      adoptSession(sessionId) {
        const space = activeSpaceOf(get().workspace);
        const known = new Set(Object.keys(space.items));
        get().dispatch({ type: "item/create", profileId: DEFAULT_PROFILE_ID, sessionId });
        return Object.keys(activeSpaceOf(get().workspace).items).find((id) => !known.has(id));
      },

      createSpace(input) {
        const before = get().workspace;
        get().dispatch({
          type: "space/create",
          name: input.name,
          ...(input.icon !== undefined ? { icon: input.icon } : {}),
          ...(input.color !== undefined ? { color: input.color } : {}),
          ...(input.profileId !== undefined ? { profileId: input.profileId } : {}),
          ...(input.cwd !== undefined ? { cwd: input.cwd } : {}),
          ...(input.env !== undefined ? { env: input.env } : {}),
        });
        const known = new Set(before.spaces.map((space) => space.id));
        const created = get().workspace.spaces.find((space) => !known.has(space.id));
        if (!created) return;
        if (input.gitIdentity !== undefined) {
          get().dispatch({
            type: "space/set-defaults",
            spaceId: created.id,
            gitIdentity: input.gitIdentity,
          });
        }
        get().dispatch({ type: "item/create", spaceId: created.id });
      },

      editSpace(spaceId, edit) {
        const { dispatch } = get();
        if (edit.name !== undefined) dispatch({ type: "space/rename", spaceId, name: edit.name });
        if (edit.color !== undefined)
          dispatch({ type: "space/set-color", spaceId, color: edit.color });
        if (edit.icon !== undefined) dispatch({ type: "space/set-icon", spaceId, icon: edit.icon });
        if (
          edit.profileId !== undefined ||
          edit.cwd !== undefined ||
          edit.env !== undefined ||
          edit.gitIdentity !== undefined
        ) {
          dispatch({
            type: "space/set-defaults",
            spaceId,
            ...(edit.profileId !== undefined ? { profileId: edit.profileId } : {}),
            ...(edit.cwd !== undefined ? { cwd: edit.cwd } : {}),
            ...(edit.env !== undefined ? { env: edit.env } : {}),
            ...(edit.gitIdentity !== undefined ? { gitIdentity: edit.gitIdentity } : {}),
          });
        }
      },

      deleteSpace(spaceId) {
        const before = get().workspace;
        get().dispatch({ type: "space/delete", spaceId, items: { mode: "close" } });
        return get().workspace !== before;
      },

      moveSpace(spaceId, index) {
        get().dispatch({ type: "space/move", spaceId, index });
      },

      activateSpace(spaceId) {
        get().dispatch({ type: "space/activate", spaceId });
      },

      activateSpaceAt(index) {
        // The switcher lists the spaces the main window can show: those another window shows are not there.
        const space = mainWindowSpaces(get().workspace)[index];
        if (space) get().dispatch({ type: "space/activate", spaceId: space.id });
      },

      activateItem(itemId) {
        const { workspace, dispatch } = get();
        dispatch({ type: "space/set-active-item", spaceId: activeSpaceOf(workspace).id, itemId });
      },

      groupItems(itemIds, name) {
        const space = activeSpaceOf(get().workspace);
        const known = new Set(treeGroups(space.tree).map((group) => group.id));
        get().dispatch({ type: "group/create-from-selection", itemIds: [...itemIds], name });
        const after = activeSpaceOf(get().workspace);
        return treeGroups(after.tree).find((group) => !known.has(group.id))?.id;
      },

      closeItems(itemIds) {
        const { dispatch } = get();
        for (const itemId of itemIds) dispatch({ type: "item/close", itemId });
      },

      closeOthers(keepIds) {
        const { workspace, dispatch } = get();
        const space = activeSpaceOf(workspace);
        const keep = new Set(keepIds);
        const first = keepIds.find((id) => space.items[id] !== undefined);
        if (first === undefined) return;
        dispatch({ type: "space/set-active-item", spaceId: space.id, itemId: first });
        for (const itemId of spaceItemIds(space)) {
          if (!keep.has(itemId) && !space.pinned.includes(itemId)) {
            dispatch({ type: "item/close", itemId });
          }
        }
      },

      openLiveEntry(groupId, key) {
        const before = get().workspace;
        const plan = planOpenLiveEntry(before, groupId, key, options.liveEntries?.(groupId) ?? []);
        if (plan === undefined) return;
        const { dispatch } = get();
        if (plan.kind === "focus") {
          dispatch({ type: "space/set-active-item", spaceId: plan.spaceId, itemId: plan.itemId });
        } else {
          const known = new Set(
            Object.keys(before.spaces.find((s) => s.id === plan.spaceId)?.items ?? {}),
          );
          const { entry } = plan;
          dispatch({
            type: "item/create",
            spaceId: plan.spaceId,
            placement: { to: "tree", groupId },
            liveKey: key,
            ...(entry.cwd !== "" ? { cwd: entry.cwd } : {}),
          });
          const space = get().workspace.spaces.find((s) => s.id === plan.spaceId);
          const made = Object.values(space?.items ?? {}).find((item) => !known.has(item.id));
          if (made !== undefined && entry.command !== undefined) {
            startCommands.set(made.focusedPaneId, entry.command);
          }
        }
        // The tab is in a space the person is not looking at: show that space.
        if (plan.spaceId !== get().workspace.activeSpaceId) {
          dispatch({ type: "space/activate", spaceId: plan.spaceId });
        }
      },

      attachSession(paneId, sessionId) {
        const { workspace } = get();
        const next = attachToWorkspace(workspace, paneId, sessionId);
        if (next === workspace) {
          // The pane closed while its shell was starting: nobody owns the session.
          kill(sessionId);
          startCommands.delete(paneId);
          return;
        }
        set({ workspace: next });
        const command = startCommands.get(paneId);
        if (command !== undefined) {
          startCommands.delete(paneId);
          options.onStartCommand?.(paneId, sessionId, command);
        }
      },

      settlePanes(settled) {
        const { workspace, failedPaneIds } = get();
        let next = workspace;
        const failed: Id[] = [];
        for (const { paneId, started } of settled) {
          const after = settleInWorkspace(next, paneId, started);
          if (after === next) {
            // The pane closed while its shell was starting: nobody owns the session.
            if (started.sessionId !== undefined) kill(started.sessionId);
            continue;
          }
          next = after;
          if (started.sessionId === undefined) failed.push(paneId);
        }
        if (next === workspace) return;
        set({
          workspace: next,
          ...(failed.length > 0 ? { failedPaneIds: [...failedPaneIds, ...failed] } : {}),
        });
      },

      setPaneLocation(paneId, location) {
        const { workspace, dispatch } = get();
        const itemId = findItemOfPane(workspace, paneId);
        if (itemId === undefined) return;
        dispatch({
          type: "pane/set-location",
          itemId,
          paneId,
          ...(location.cwd !== undefined ? { cwd: location.cwd } : {}),
          ...(location.gitBranch !== undefined ? { gitBranch: location.gitBranch } : {}),
        });
        retitle(itemId);
      },

      setPaneFolder(paneId, cwd) {
        const { workspace, dispatch } = get();
        const itemId = findItemOfPane(workspace, paneId);
        if (itemId === undefined) return;
        dispatch({ type: "pane/set-shell-folder", itemId, paneId, cwd });
        retitle(itemId);
      },

      setPaneTitle(paneId, title) {
        const { workspace, dispatch } = get();
        const itemId = findItemOfPane(workspace, paneId);
        if (itemId === undefined) return;
        dispatch({ type: "pane/set-title", itemId, paneId, title });
      },

      setPaneCommand(paneId, event) {
        const { workspace, dispatch } = get();
        const itemId = findItemOfPane(workspace, paneId);
        if (itemId === undefined) return;
        if (event.kind === "start") {
          dispatch({
            type: "pane/command-start",
            itemId,
            paneId,
            ...(event.text !== undefined ? { text: event.text } : {}),
          });
        } else {
          dispatch({
            type: "pane/command-end",
            itemId,
            paneId,
            ...(event.text !== undefined ? { text: event.text } : {}),
            ...(event.exitCode !== undefined ? { exitCode: event.exitCode } : {}),
            ...(event.durationMs !== undefined ? { durationMs: event.durationMs } : {}),
          });
        }
        retitle(itemId);
        if (event.kind === "end") reportToSystem(paneId, { kind: "command-end", command: event });
      },

      notifyPane(paneId, event) {
        const { workspace, dispatch } = get();
        const itemId = findItemOfPane(workspace, paneId);
        if (itemId === undefined) return;
        dispatch({
          type: "pane/notify",
          itemId,
          paneId,
          ...(event.kind === "bell" ? { bell: true } : {}),
        });
        reportToSystem(paneId, { kind: "attention", attention: event });
      },

      showLastUnread() {
        const { workspace, dispatch } = get();
        const target = lastUnread(workspace);
        if (target === undefined) return false;
        // The pane gets the focus before its space is shown, so it is the one that is read.
        dispatch({ type: "space/set-active-item", spaceId: target.spaceId, itemId: target.itemId });
        dispatch({ type: "pane/focus", itemId: target.itemId, paneId: target.paneId });
        dispatch({ type: "space/activate", spaceId: target.spaceId });
        return true;
      },

      flush() {
        return writer.flush();
      },
    };
  });
}
