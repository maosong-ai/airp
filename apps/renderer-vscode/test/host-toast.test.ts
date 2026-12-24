import { Window } from "happy-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { showHostToast } from "../src/webview/host-toast";

describe("host-toast", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("keeps failed toasts for 8s and success toasts for 3s", () => {
    vi.useFakeTimers();
    const window = new Window();
    const { document } = window;
    document.body.innerHTML = `<div id="toaster" class="airp-toaster"></div>`;

    showHostToast(document as unknown as Document, {
      kind: "renderFailed",
      openOutput: "Open Output",
      title: "Render failed",
    });
    showHostToast(document as unknown as Document, {
      kind: "exportSucceeded",
      title: "Render succeeded",
    });

    expect(document.querySelectorAll(".airp-toast")).toHaveLength(2);

    vi.advanceTimersByTime(3000);
    expect(document.querySelectorAll(".airp-toast")).toHaveLength(1);
    expect(document.querySelector(".airp-toast")?.getAttribute("role")).toBe(
      "alert"
    );

    vi.advanceTimersByTime(5000);
    expect(document.querySelectorAll(".airp-toast")).toHaveLength(0);
  });

  it("adds Open Output only for renderFailed", () => {
    const window = new Window();
    const { document } = window;
    document.body.innerHTML = `<div id="toaster" class="airp-toaster"></div>`;

    showHostToast(document as unknown as Document, {
      kind: "renderFailed",
      openOutput: "Open Output",
      title: "Render failed",
    });
    showHostToast(document as unknown as Document, {
      kind: "exportFailed",
      openOutput: "Open Output",
      title: "Render failed",
    });

    const toasts = document.querySelectorAll(".airp-toast");
    expect(
      toasts[0]?.querySelector("[data-airp-open-output]")?.textContent
    ).toBe("Open Output");
    expect(toasts[1]?.querySelector("[data-airp-open-output]")).toBeNull();
  });
});
