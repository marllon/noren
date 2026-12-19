import type { ShellProfile } from "@noren/model";
import { ContextMenu } from "./ContextMenu";
import type { MenuEntry } from "./ContextMenu";
import { useT } from "./i18n";
import type { MenuPoint } from "./SpaceMenu";

/**
 * One entry per profile, in the order the backend gives them (the shells of this computer, then the
 * ones of `config.jsonc`); the profile used when none is named says so. `defaultLabel` turns a name
 * into the label of that profile.
 */
export function profileMenuEntries(
  profiles: readonly ShellProfile[],
  defaultLabel: (name: string) => string,
  onPick: (profileId: string) => void,
): MenuEntry[] {
  return profiles.map((profile) => ({
    label: profile.default ? defaultLabel(profile.name) : profile.name,
    onSelect: () => onPick(profile.id),
  }));
}

interface ProfileMenuProps {
  /** Accessible name of the menu: what picking a profile does. */
  label: string;
  point: MenuPoint;
  profiles: readonly ShellProfile[];
  /** Called with the id of the profile picked; the menu is closed first. */
  onPick(profileId: string): void;
  onClose(): void;
}

/** The profiles to pick from, at the pointer: for a new tab, or for a pane opened again. */
export function ProfileMenu({ label, point, profiles, onPick, onClose }: ProfileMenuProps) {
  const t = useT();
  const entries = profileMenuEntries(
    profiles,
    (name) => t("profileMenu.default", { name }),
    (profileId) => {
      onClose();
      onPick(profileId);
    },
  );
  if (entries.length === 0) {
    entries.push({ label: t("profileMenu.none"), disabled: true, onSelect: () => undefined });
  }
  return <ContextMenu label={label} point={point} entries={entries} onClose={onClose} />;
}
