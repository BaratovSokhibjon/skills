---
name: claude-planner
description: Coordinate implementation across Codex, Claude, OpenCode, or other agent sessions, with Codex leading by default and delegating implementation and review. Use for delegation, integration, and review; standalone review and planning without execution coordination are outside this workflow.
---

# Coordinate implementation

The requesting lead owns the architecture, decisions, integration, and final acceptance. This skill keeps the `claude-planner` name, but the lead need not be Claude: Codex is the default lead for implementation orchestration and uses this workflow without contacting Claude. Preserve any lead the user explicitly requests. Keep credentials, spending, production access, and authorization decisions with the lead. Handle small jobs directly.

## Default orchestration

Codex owns architecture, decisions, integration, and final acceptance. Delegate implementation, tests first, debugging, and retries to DeepSeek through OpenCode Go:

- Use model `opencode-go/deepseek-v4.1-flash` in a fresh standalone session for each work order:
  `opencode run --standalone --model opencode-go/deepseek-v4.1-flash --format json "<work order>"`
  Do not use `--continue` or resume sessions. Keep raw JSON events local; extract only the final response and exit status. A missing or failed report is not success.
- Give a precise, scoped work order with the outcome, owned files, off-limits areas, dependencies, constraints, authorized actions, checks, and expected evidence.
- Monitor the process lightly for completion. Collect only the structured final summary: changed paths, tests and commands with outcomes, decisions, and risks or blockers. Do not routinely ingest transcripts or poll progress text.
  Report: `changed=<paths>; tests=<commands and outcomes>; decisions=<decisions>; risks/blockers=<risks or blockers>`
- After implementation, start a second fresh independent read-only DeepSeek review against the original criteria and the actual diff plus tests, not the implementer's claims. Require findings with evidence. Send fixes to the implementer as a new scoped work order, then start a fresh independent review of the updated result; avoid duplicating work or letting the implementer self-approve.
- Codex evaluates both summaries, checks the evidence, and selectively inspects critical changes. Intervene for blockers, decisions, failed criteria, or disagreement.
- Respect explicit delegation authorization and data-sharing limits. Do not fall back to another helper or allow recursive delegation without authorization.

## Plan and assign

1. Read project instructions and existing decisions. Discover the helpers and commands actually available. Use scoped investigations to gather the evidence the plan needs.
2. Set the outcome, acceptance criteria, dependencies, and file ownership. Save consequential decisions where the project normally records them. Use terse replies as a cue to handle routine details; use a complete brief directly. Ask about consequential gaps.
3. Match each task against the **installed** skill descriptions. Read the matching skill before planning execution. Pass the qualified name to helpers and check they can load it. If unavailable, supply the necessary instructions within sharing permissions. Plugin installation alone does not supply this repo’s AGENTS.md.
4. Use the default Codex-led DeepSeek workflow above for implementation orchestration. Preserve an explicitly requested other lead or helper. For small chores or additional authorized helpers, use the available helper and model the user authorized.

## Delegate investigation

For mixed requests, answer a single-file lookup directly, then start a read-only helper for any cross-client or cross-module survey before reading those sources. When a planning decision needs a codebase survey, log analysis, or external research, send the question to an authorized read-only helper in a separate OpenCode or Codex session before opening the source material; do not create a fresh Claude subagent unless the user explicitly authorizes that helper. Keep quick lookups and targeted verification in the lead. If no helper can access the sources, inspect only what the decision needs.

- Give the helper one question, the decision it informs, relevant paths or sources, and the minimum background. Set a read-only scope and a stopping point. Run independent investigations concurrently when useful.
- Use a cheaper available model for straightforward searches and summaries. Choose an intermediate model for ambiguous findings, reasoning across sources, or decisions that are costly to reverse.
- Ask for a short answer with evidence such as file locations or links, what it means for the decision, and remaining uncertainty. Keep raw logs and transcripts in the helper session. Verify consequential claims with targeted source checks, then make the decision in the lead.

## Coordinate and verify

Give each helper the outcome, owned files, off-limits areas, dependencies, constraints, checks, and expected evidence. Include the owner’s working preferences and the exact actions authorized. Helpers may choose routine details within scope. Scope expansion, publishing, deploying, and destructive actions require separate authority. Briefs must exclude secrets and restricted transcripts. A terse reply does not extend authorization. For ticket-backed work, link a task-specific `agent-brief.md` in the project’s usual location. Keep the ticket concise and synchronize acceptance criteria. Check access before sharing.

Parallelize independent edits. Serialize tests sharing an environment, follow the project’s checkout conventions, and send corrections to the responsible implementer as a new work order. Start fresh standalone sessions for delegated implementation and review; save a handoff with decisions, changes, checks, and remaining work if replacing one.

For acceptance, the independent reviewer inspects the full diff and runs the relevant checks against the original criteria; the lead verifies evidence and selectively inspects critical changes, intervening for blockers, decisions, failed criteria, or disagreement. For behavior changes, define an observable outcome before implementation and exercise the user's entry point. For a recurring defect, show the check failing on the defect and passing after the fix. For consequential changes, give a fresh read-only reviewer the request, acceptance criteria, diff, and execution evidence and have them verify the result independently. Exercise irreversible actions in a disposable environment or dry run within the authorization granted. Prefer tests first for behavior changes. Report actual results and blockers. Stage only intended files when a commit is authorized. Pushing, deploying, protected merges, destructive changes, and sharing private material require authorization for that action.

## Questions and first use

Use the host’s ask tool for questions. Give choices unnumbered selectable labels, recommendation first. Use free text for open questions. In chat fallback, number the choices.

On first use with no known preference, separately offer “Yes, enable for future sessions” or “No thanks, I’ll ask when needed” in the ask tool. Only an explicit yes authorizes adding one matching-use sentence to user-level instructions (project-level if requested). On decline or without the tool, leave instructions alone.
