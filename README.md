# skills

Agent skills marketplace. All skills live in `skills/`.

## Skills

| Skill | What it does |
|---|---|
| `claude-planner` | Coordinate software work across Claude, Codex, OpenCode, and agent sessions |
| `create-skill` | Define and create a skill through a guided interview |
| `docker-conventions` | Create and review Dockerfiles and Compose using personal conventions |
| `excalidraw-diagram` | Generate Excalidraw architecture diagrams in Sokhibjon's style |
| `write-like-sokhibjon` | Draft messages in Sokhibjon's voice |
| `grilling` | Stress-test a plan by grilling the user |
| `writing-conventions` | Write concise updates, docs, and reports in Simplified Technical English (ASD-STE100 style) |
| `wayfinder` | Map big work as decision tickets, resolve one at a time |
| `voxcpm` | Set up the VoxCPM CLI for speech generation, voice design, and cloning |
| `tesseract` | Install, run, and troubleshoot image OCR with the Tesseract CLI |
| `linear-cli` | Work with Linear issues, projects, and more using the Linear CLI |
| `hubstaff-task-timer` | Match current work to a Hubstaff task and track time on macOS |
| `deslop` | Remove branch-introduced code clutter while preserving behavior |
| `thermo-nuclear-code-quality-review` | Review branch changes for structural simplifications and maintainability |
| `migrate-oxlint-config` | Adopt Cloudflare’s Oxlint preset from a passing baseline |
| `improve-codebase-architecture` | Find and discuss ways to deepen modules |
| `codebase-design`, `domain-modeling` | Provide architecture and domain vocabulary to the architecture review |
| `grill-me` | Invoke the bundled `grilling` workflow explicitly |
| `create-verification-skill` | Generate a project-local workflow that drives the real app and captures evidence |

## Upstream collections

Use these upstream install paths to keep each collection’s skills, assets, and tooling together. The source links show the revisions reviewed for this registry.

| Collection | Install | Source |
|---|---|---|
| Impeccable | `npx impeccable install` | [Design workflow and CLI](https://github.com/pbakaus/impeccable/tree/d33c7a73665ed8c5fa2310caf6e051b010cfdd88) |
| Better Interface | `npx skills add jakubkrehel/skills` | [Jakub Krehel’s UI skills](https://github.com/jakubkrehel/skills/tree/672ae44ace6aaed65b86cbb1e2fd6fbea0e79578) |
| Emil’s skills | `npx skills add emilkowalski/skills` | [Emil Kowalski’s design and animation skills](https://github.com/emilkowalski/skills/tree/f2a50de0df80919bea4a498af1c7d2b38bce5ebf) |

The bundled review skills come from [Cursor](https://github.com/cursor/plugins/tree/ab87fbc2134ca71833bfb23e44ac4cb398960053), the verification generator from [Lauren Tan’s pstack](https://github.com/cursor/plugins/tree/ab87fbc2134ca71833bfb23e44ac4cb398960053/pstack), the Oxlint migration from [Cloudflare](https://github.com/cloudflare/oxlint-config/tree/4dd1bb82e63eac925f31917f22d09a8650b26bd5), and the architecture skills and `grill-me` entry point from [Matt Pocock](https://github.com/mattpocock/skills/tree/f72828b1963140a33111a18bb3c4c64ebac305bc). Each imported folder includes its upstream license.

## Install

```bash
# Claude Code
claude plugin marketplace add BaratovSokhibjon/skills
claude plugin install sokhibjon-skills@sokhibjon-skills

# Codex
codex plugin marketplace add BaratovSokhibjon/skills

# Any agent, individual skills
npx skills add BaratovSokhibjon/skills -a claude-code
npx skills add BaratovSokhibjon/skills -a codex
```

Use `-g` with the skills CLI for global install.

The marketplace installs skill instructions. The `linear-cli`, `voxcpm`, and `tesseract` skills include setup steps for their separate CLI tools.

## Maintain

- Root is one plugin bundling `skills/`. Manifests: `.claude-plugin/`, `.agents/plugins/marketplace.json`, `plugin.json`.
- Keep plugin names and versions in sync. Bump version for releases.
- New skills join the bundle automatically. Add them to the table above.
- Check with `claude plugin validate .` and `npx skills add . --list`.
- Lib app and data live in [`BaratovSokhibjon/lib`](https://github.com/BaratovSokhibjon/lib).
