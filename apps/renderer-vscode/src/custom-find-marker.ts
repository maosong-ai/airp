import { escapeHtml } from "./escape-html";

/** Host → webview: enable in-page find bar (Cursor). Value is `"true"` | `"false"`. */
export const CUSTOM_FIND_ATTR = "data-airp-use-custom-find";

export interface CustomFindCopy {
  readonly close: string;
  readonly find: string;
  readonly nextMatch: string;
  readonly previousMatch: string;
}

export function customFindMarkerHtml(
  useCustomFind: boolean,
  copy?: CustomFindCopy
): string {
  const labels = copy
    ? ` data-airp-find-copy-label="${escapeHtml(copy.find)}" data-airp-find-copy-prev="${escapeHtml(copy.previousMatch)}" data-airp-find-copy-next="${escapeHtml(copy.nextMatch)}" data-airp-find-copy-close="${escapeHtml(copy.close)}"`
    : "";
  return `<div hidden ${CUSTOM_FIND_ATTR}="${useCustomFind ? "true" : "false"}"${labels}></div>`;
}

export function readUseCustomFind(doc: Document): boolean {
  return (
    doc
      .querySelector(`[${CUSTOM_FIND_ATTR}]`)
      ?.getAttribute(CUSTOM_FIND_ATTR) === "true"
  );
}

export function readCustomFindCopy(doc: Document): CustomFindCopy {
  const marker = doc.querySelector(`[${CUSTOM_FIND_ATTR}]`);
  return {
    close: marker?.getAttribute("data-airp-find-copy-close") || "Close",
    find: marker?.getAttribute("data-airp-find-copy-label") || "Find",
    nextMatch: marker?.getAttribute("data-airp-find-copy-next") || "Next match",
    previousMatch:
      marker?.getAttribute("data-airp-find-copy-prev") || "Previous match",
  };
}
