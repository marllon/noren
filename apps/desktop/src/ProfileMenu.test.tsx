import { createDefaultWorkspace, createSequentialIds } from "@noren/model";
import type { ShellProfile, Space } from "@noren/model";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { setLanguage } from "./i18n";
import { ProfileMenu, profileMenuEntries } from "./ProfileMenu";
import { SpaceDialog } from "./SpaceDialog";

// The list of profiles a new tab or a pane opened again starts with, and the profile of the new tabs
// of a space in the space dialog, rendered to markup in both languages.

afterEach(() => setLanguage("en"));

const PROFILES: ShellProfile[] = [
  { id: "pwsh", name: "PowerShell", default: true },
  { id: "cmd", name: "Command Prompt", default: false },
  { id: "agent-cli", name: "Agent CLI", default: false },
];

const nothing = (): undefined => undefined;

describe("profileMenuEntries", () => {
  it("lists every profile in order, the default one marked, and picks it by id", () => {
    const pick = vi.fn();
    const entries = profileMenuEntries(PROFILES, (name) => `${name} *`, pick);
    expect(entries.map((entry) => entry.label)).toEqual([
      "PowerShell *",
      "Command Prompt",
      "Agent CLI",
    ]);
    entries[2]?.onSelect();
    expect(pick).toHaveBeenCalledWith("agent-cli");
  });

  it("has nothing for no profiles", () => {
    expect(profileMenuEntries([], (name) => name, nothing)).toEqual([]);
  });
});

describe("ProfileMenu", () => {
  const menu = (profiles: readonly ShellProfile[]) =>
    renderToStaticMarkup(
      <ProfileMenu
        label="New tab with a profile"
        point={{ x: 10, y: 20 }}
        profiles={profiles}
        onPick={nothing}
        onClose={nothing}
      />,
    );

  it("is a menu named after what it does, one item per profile", () => {
    const html = menu(PROFILES);
    expect(html).toContain('role="menu"');
    expect(html).toContain('aria-label="New tab with a profile"');
    expect(html.match(/role="menuitem"/g)).toHaveLength(3);
    expect(html).toContain(">PowerShell (default)<");
    expect(html).toContain(">Agent CLI<");
  });

  it("says there are no profiles, as an item that does nothing", () => {
    const html = menu([]);
    expect(html).toContain(">No profiles<");
    expect(html).toContain("disabled");
  });

  it("speaks Portuguese", () => {
    setLanguage("pt-BR");
    expect(menu(PROFILES)).toContain(">PowerShell (padrão)<");
    expect(menu([])).toContain(">Nenhum perfil<");
  });
});

describe("the profile field of the space dialog", () => {
  const space = (profileId: string | undefined): Space => {
    const first = createDefaultWorkspace({ newId: createSequentialIds("d") }).spaces[0];
    if (!first) throw new Error("the default workspace has no space");
    return {
      ...first,
      defaults: { env: {}, ...(profileId !== undefined ? { profileId } : {}) },
    };
  };
  const dialog = (profileId?: string) =>
    renderToStaticMarkup(
      <SpaceDialog
        space={space(profileId)}
        profiles={PROFILES}
        onSubmit={nothing}
        onCancel={nothing}
      />,
    );

  it("offers the default of the computer and every profile, the space's chosen", () => {
    const html = dialog("cmd");
    expect(html).toContain("Profile of new tabs");
    expect(html).toContain('<option value="">Default of this computer</option>');
    expect(html).toContain('<option value="pwsh">PowerShell</option>');
    expect(html).toContain('<option value="cmd" selected="">Command Prompt</option>');
  });

  it("chooses the default of the computer for a space with no profile", () => {
    expect(dialog()).toContain('<option value="" selected="">Default of this computer</option>');
  });

  it("keeps a profile the space names that is gone, and says so", () => {
    expect(dialog("old-shell")).toContain(
      '<option value="old-shell" selected="">old-shell (not found)</option>',
    );
  });

  it("speaks Portuguese", () => {
    setLanguage("pt-BR");
    const html = dialog();
    expect(html).toContain("Perfil das novas abas");
    expect(html).toContain("Padrão do computador");
  });
});
