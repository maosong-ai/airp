import { l10n } from "vscode";
import type { CustomFindCopy } from "./custom-find-marker";
import type { ReaderHeaderCopy } from "./reader-header";

export interface HostUiCopy extends CustomFindCopy, ReaderHeaderCopy {
  readonly openOutput: string;
  readonly panelTitle: string;
  readonly renderFailed: string;
  readonly renderFailedDetail: string;
  readonly rendering: string;
  readonly renderSucceeded: string;
}

/** Resolve plugin chrome strings for the current editor display language. */
export function hostUiCopy(): HostUiCopy {
  return {
    close: l10n.t("Close"),
    editSource: l10n.t("Edit Source"),
    exportLabel: l10n.t("Export"),
    find: l10n.t("Find"),
    html: l10n.t("HTML"),
    markdown: l10n.t("Markdown"),
    nextMatch: l10n.t("Next match"),
    openOutput: l10n.t("Open Output"),
    panelTitle: l10n.t("AIRP Renderer"),
    previousMatch: l10n.t("Previous match"),
    renderFailed: l10n.t("Render failed"),
    renderFailedDetail: l10n.t(
      "Render failed. See diagnostics below or open the Output channel."
    ),
    renderSucceeded: l10n.t("Render succeeded"),
    rendering: l10n.t("Rendering…"),
  };
}

export function hostErrorMessage(
  key:
    | "AIRP document was deleted"
    | "Export failed"
    | "Open a *.airp.json Renderer view to edit source"
    | "Open a *.airp.json file to render"
): string {
  return l10n.t(key);
}

export function hostOpenHrefErrorMessage(
  reason: "not-found" | "open-failed" | "rejected-scheme",
  href: string
): string {
  if (reason === "rejected-scheme") {
    return l10n.t("This link uses a blocked URI scheme: {0}", href);
  }
  if (reason === "not-found") {
    return l10n.t("Could not find the file or folder: {0}", href);
  }
  return l10n.t("Could not open the link: {0}", href);
}
