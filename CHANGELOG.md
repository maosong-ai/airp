# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Other Skills can invoke `/airp-plan` to write an AIRP plan document

### Changed

- `/airp-plan` can start when you ask to write software changes as an AIRP plan document
- `/airp` is started by other Skills only when they need to persist an AIRP document

## [1.4.0] - 2026-12-29

### Added

- `/airp-remember` Skill saves a sudden idea, future plan, or spark from mid-chat as an AIRP memo (default folder `.docs/airp-remember/`), can write more than one memo from one request, and then returns to the work already in progress
- Project and AIRP Renderer READMEs link each Skill to a localized use-case page

### Changed

- `/airp` writes new AIRP documents and work copies into the current project
- `/airp-plan` writes a glossary as a table when the plan needs shared names, and can include a change surface on a draft
- `/airp-plan` asks you to choose draft or ready to implement, then saves; ready-to-implement plans use numbered implementation steps and place the stage-completion board above each stage's tests
- `/airp-build` requires a git repository, reviews each stage against the project's coding standards and the plan, seals the stage, then proposes a git commit; wrap-up follows the project's own fix, check, and test rules when they exist; the plan is marked implemented only after every stage is sealed and the full-project wrap-up has passed
- Project and AIRP Renderer READMEs list `/airp-remember` and describe `/airp-build` review as code review

## [1.3.0] - 2026-12-25

### Added

- AIRP Renderer can open links
- Sources entries can be opened as links

### Changed

- AIRP Renderer plugin chrome follows the editor display language (commands, settings, loading, find, toasts, and error messages)
- Render-failure toasts stay at the top of the Renderer view and include Open Output
- `/airp-build` asks whether to continue on a dirty worktree, lets you choose how many dual-track review rounds to run, and marks the plan implemented only after every stage is sealed
- `/airp-plan` writes ready-to-implement plans with every implementation checklist item left unchecked
- Project and AIRP Renderer READMEs introduce `/airp`, `/airp-plan`, `/airp-build`, and Cursor install from Open VSX

### Fixed

- Marketplace and Open VSX listings can open README language links (they now point at the GitHub copies)

## [1.2.0] - 2026-12-24

### Added

- `/airp-plan` Skill writes one human-readable AIRP plan document as a draft or a ready-to-implement plan, with stages, per-stage tests, and a stage completion switch
- `/airp-build` Skill implements a named ready-to-implement AIRP plan one unfinished stage at a time
- Other Skills can invoke `/airp` to persist an AIRP document

### Changed

- `/airp` Skill can start when you ask to write or update an AIRP document
- `/airp` Skill writes Schema Version `1.1.0` AIRP documents only; updating a document with another Schema Version leaves that file unchanged
- HTML section titles are underlined at every level
- HTML file trees show annotations next to change badges

## [1.1.5] - 2026-12-22

### Changed

- `/airp` Skill generates and updates AIRP documents faster, with lower token use
- New `/airp` documents are named `YYYYMMDD-<slug>.airp.json`

### Fixed

- Invalid AIRP documents now produce far fewer irrelevant validation errors

## [1.1.4] - 2026-09-29

### Changed

- AIRP Renderer opens `*.airp.json` faster in VS Code / Cursor

## [1.1.3] - 2026-09-24

### Added

- Blocks catalog in the project and AIRP Renderer extension READMEs

### Fixed

- Validation and rendering of existing Schema Version `1.0.0` `*.airp.json` documents (broken in 1.1.2 after the schema `1.1.0` rebuild)
- Document schema `$id` URLs now point at the published `JSON-SCHEMA-v*` tags (previous `$id` values were wrong)
- HTML chrome requires the document’s Schema Version instead of a stand-in protocol label

## [1.1.2] - 2026-09-22

### Added

- Protocol Schema Version `1.1.0`: required Machine Handle `@id` on Blocks; Plain String / Markdown String copy types; single-locale `i18n.locale`; `createdBy` / `updatedBy` instead of `authors`
- Side-by-side support for Schema Versions `1.0.0` and `1.1.0` in protocol, validate, and render
- Published Validate CLI `@airp/validate-cli` (`airp-validate`) on npm (text / JSON reporters)
- AIRP Renderer VS Code / Cursor extension for reading `*.airp.json` and exporting HTML / Markdown
- pnpm + Turbo monorepo under `packages/` and `apps/` with `@airp/*` libraries

### Changed

- `/airp` Skill focuses on authoring and validation (no longer ships bundled dashboard / HTML / Markdown render skills with vendored renderer dist)

### Removed

- Removed `/airp-dashboard`, `/airp-html`, and `/airp-markdown` skills; use the AIRP Renderer extension (renderer-cli remains for local / dev use)
- Removed the previous monolithic `renderer/` package and skill-vendored build layout

## [1.0.0] - 2026-06-16

### Added

- Initial AIRP document schema (`schemaVersion` `1.0.0`) with structured Blocks, multilingual `i18n`, and JSON Schema validation
- `/airp` Skill to generate and validate `*.airp.json` sources
- `/airp-dashboard`, `/airp-html`, and `/airp-markdown` skills for browser preview and HTML / Markdown export
- HTML and Markdown render targets with locale selection, themes, and Mermaid diagrams
- Multilingual project READMEs

[1.4.0]: https://github.com/maosong-ai/airp/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/maosong-ai/airp/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/maosong-ai/airp/compare/v1.1.5...v1.2.0
[1.1.5]: https://github.com/maosong-ai/airp/compare/v1.1.4...v1.1.5
[1.1.4]: https://github.com/maosong-ai/airp/compare/v1.1.3...v1.1.4
[1.1.3]: https://github.com/maosong-ai/airp/compare/v1.1.2...v1.1.3
[1.1.2]: https://github.com/maosong-ai/airp/compare/v1.0.0...v1.1.2
[1.0.0]: https://github.com/maosong-ai/airp/releases/tag/v1.0.0
