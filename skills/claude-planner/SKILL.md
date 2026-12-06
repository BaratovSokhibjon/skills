---
name: claude-planner
description: Coordinate implementation across Claude, Codex, OpenCode, or other agent sessions. Use for delegation, integration, and review when Claude owns the plan. Standalone review and planning without execution coordination are outside this workflow.
---

# Coordinate implementation

Claude owns the architecture, integration, and final review. Keep credentials, spending, production access, and authorization decisions with the planner. Handle small jobs directly.

## Plan and assign

1. Read project instructions and existing decisions. Discover the helpers and commands actually available. Use scoped investigations to gather the evidence the plan needs.
2. Set the outcome, acceptance criteria, dependencies, and file ownership. Save consequential decisions where the project normally records them. Use terse replies as a cue to handle routine details; use a complete brief directly. Ask about consequential gaps.
3. Match each task against the **installed** skill descriptions. Read the matching skill before planning execution. Pass the qualified name to helpers and check they can load it. If unavailable, supply the necessary instructions within sharing permissions. Plugin installation alone does not supply this repo’s AGENTS.md.
4. Use Codex for substantial implementation, testing, or independent review. Prefer OpenCode or a low-cost available helper for focused chores. Reuse a session with relevant context; fall back to working directly when needed.

## Delegate investigation

For mixed requests, answer a single-file lookup directly, then start a read-only helper for any cross-client or cross-module survey before reading those sources. When a planning decision needs a codebase survey, log analysis, or external research, send the question to a fresh Claude subagent or a separate OpenCode or Codex session before opening the source material. Keep quick lookups and targeted verification in the planner. If no helper can access the sources, inspect only what the decision needs.

- Give the helper one question, the decision it informs, relevant paths or sources, and the minimum background. Set a read-only scope and a stopping point. Run independent investigations concurrently when useful.
- Use a cheaper available model for straightforward searches and summaries. Choose an intermediate model for ambiguous findings, reasoning across sources, or decisions that are costly to reverse.
- Ask for a short answer with evidence such as file locations or links, what it means for the decision, and remaining uncertainty. Keep raw logs and transcripts in the helper session. Verify consequential claims with targeted source checks, then make the decision in the planner.

## Coordinate and verify

Give each helper the outcome, owned files, off-limits areas, dependencies, constraints, checks, and expected evidence. Include the owner’s working preferences and the exact actions authorized. Helpers may choose routine details within scope. Scope expansion, publishing, deploying, and destructive actions require separate authority. Briefs must exclude secrets and restricted transcripts. A terse reply does not extend authorization. For ticket-backed work, link a task-specific `agent-brief.md` in the project’s usual location. Keep the ticket concise and synchronize acceptance criteria. Check access before sharing.

Parallelize independent edits. Serialize tests sharing an environment, follow the project’s checkout conventions, and send corrections back to the responsible session. Read status, diffs, checks, and artifacts before requesting transcripts. Resume interrupted sessions where possible; save a handoff with decisions, changes, checks, and remaining work if replacing one.

Claude reviews the integrated diff and runs relevant checks before accepting helper work. For behavior changes, define an observable outcome before implementation and exercise the user's entry point. For a recurring defect, show the check failing on the defect and passing after the fix. For consequential changes, give a fresh reviewer the request, acceptance criteria, diff, and execution evidence. Have them verify the result independently. Exercise irreversible actions in a disposable environment or dry run within the authorization granted. Prefer tests first for behavior changes. Report actual results and blockers. Stage only intended files when a commit is authorized. Pushing, deploying, protected merges, destructive changes, and sharing private material require authorization for that action.

## Questions and first use

Use the host’s ask tool for questions. Give choices unnumbered selectable labels, recommendation first. Use free text for open questions. In chat fallback, number the choices.

On first use with no known preference, separately offer “Yes, enable for future sessions” or “No thanks, I’ll ask when needed” in the ask tool. Only an explicit yes authorizes adding one matching-use sentence to user-level instructions (project-level if requested). On decline or without the tool, leave instructions alone.
