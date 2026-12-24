import { describe, expect, it } from "vitest";
import {
  buildAppHeader,
  buildExportHeader,
  type ReaderHeaderCopy,
} from "../src/reader-header";

const COPY: ReaderHeaderCopy = {
  editSource: "Edit Source",
  exportLabel: "Export",
  html: "HTML",
  markdown: "Markdown",
};

describe("reader-header", () => {
  it("emits Edit Source and export menu with sources-aligned chrome", () => {
    const html = buildAppHeader(COPY);
    expect(html).toContain("data-airp-edit-source");
    expect(html).toContain('href="#airp-icon-file-text"');
    expect(html).toContain("Edit Source");
    expect(html).toContain("data-airp-export");
    expect(html).toContain("data-airp-export-menu-header");
    expect(html).toContain("data-airp-export-menu-items");
    expect(html).toContain("airp-float-panel");
    expect(html).toContain("airp-interactive");
    expect(html).toContain("inline-flex items-center justify-center");
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('href="#airp-icon-download"');
    expect(html).toContain('data-airp-export-format="html"');
    expect(html).toContain('data-airp-export-format="markdown"');
  });

  it("uses the provided header copy", () => {
    const html = buildAppHeader({
      editSource: "编辑源文档",
      exportLabel: "导出",
      html: "HTML",
      markdown: "Markdown",
    });
    expect(html).toContain("编辑源文档");
    expect(html).toContain("导出");
    expect(html).not.toContain("Edit Source");
  });

  it("export header stays available alone", () => {
    const html = buildExportHeader(COPY);
    expect(html).toContain("data-airp-export");
    expect(html).not.toContain("data-airp-edit-source");
  });
});
