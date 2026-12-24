import type { ToastKind } from "../messages";

const DURATION_MS: Record<ToastKind, number> = {
  exportFailed: 8000,
  exportSucceeded: 3000,
  renderFailed: 8000,
};

/** Remove a toast node after its duration. */
export function dismissHostToast(toastEl: HTMLElement): void {
  if (toastEl.isConnected) {
    toastEl.remove();
  }
}

/** Host toast in `#toaster` / `.airp-toaster`. */
export function showHostToast(
  doc: Document,
  options: { kind: ToastKind; openOutput?: string; title: string }
): ReturnType<typeof setTimeout> | undefined {
  const title = options.title.trim();
  if (!title) {
    return undefined;
  }
  const toaster = ensureToaster(doc);
  const succeeded = options.kind === "exportSucceeded";
  const category = succeeded ? "success" : "error";
  const durationMs = DURATION_MS[options.kind];

  const toastEl = doc.createElement("div");
  toastEl.className = "airp-toast";
  toastEl.setAttribute("role", succeeded ? "status" : "alert");
  toastEl.setAttribute("aria-atomic", "true");
  toastEl.dataset.category = category;

  const heading = doc.createElement("h2");
  heading.textContent = title;
  toastEl.append(heading);

  const openOutput = options.openOutput?.trim() ?? "";
  if (options.kind === "renderFailed" && openOutput) {
    const link = doc.createElement("a");
    link.href = "#";
    link.setAttribute("data-airp-open-output", "");
    link.textContent = openOutput;
    toastEl.append(link);
  }

  toaster.append(toastEl);

  return globalThis.setTimeout(() => {
    dismissHostToast(toastEl);
  }, durationMs);
}

function ensureToaster(doc: Document): HTMLElement {
  const existing = doc.getElementById("toaster");
  if (existing) {
    return existing;
  }
  const toaster = doc.createElement("div");
  toaster.id = "toaster";
  toaster.className = "airp-toaster";
  doc.body.append(toaster);
  return toaster;
}
