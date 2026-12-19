import { t } from "./i18n";

export interface PaneEndedProps {
  /** Exit code of the shell, when it is known. */
  code: number | undefined;
  /** Puts a new shell in the place of this one, in the same folder (`pane/restart`). */
  onRestart(): void;
  onClose(): void;
}

/**
 * The bar over the foot of a terminal pane whose shell has ended: it says so, with the exit code,
 * and offers to open a new shell in the same place or to close the pane. What the shell printed stays
 * above it, readable and selectable.
 */
export function PaneEnded({ code, onRestart, onClose }: PaneEndedProps) {
  return (
    <div className="pane-ended" role="status" data-nr-part="pane-ended">
      <span className="pane-ended-text">
        {code === undefined ? t("paneEnded.message") : t("paneEnded.messageCode", { code })}
      </span>
      <button type="button" data-nr-part="pane-ended-restart" onClick={onRestart}>
        {t("paneEnded.restart")}
      </button>
      <button type="button" data-nr-part="pane-ended-close" onClick={onClose}>
        {t("paneEnded.close")}
      </button>
    </div>
  );
}
