---
name: claude-planner
description: Coordinates software work with Claude as planner and reviewer, using Codex, OpenCode, and other sessions for scoped execution. Use when orchestrating implementation, coordinating sessions, or splitting multi-step work across agents. Not for standalone coding questions or planning without execution coordination.
---

# Claude planner

## Questions and first use

Use the host ask tool for user questions (for example, `request_user_input_async` in Codex or `AskUserQuestion` in Claude Code). Pass concrete choices as selectable options with plain, unnumbered labels. Put the recommended choice first when there is one. Use free text for open-ended questions. If the tool is unavailable, ask in chat and number any choices.

On first use, if the user has no known preference for this skill, offer to use it automatically for matching work in future sessions. Use the ask tool with “Yes, enable for future sessions” first and “No thanks, I’ll ask when needed” second. Keep this offer separate from the current task. Only after an explicit yes, add one matching-use sentence to the agent’s user-level instructions (or project instructions if requested). Honor known preferences. If declined or the ask tool is unavailable, leave instructions unchanged.

Own architecture, planning, delegation, integration, and final judgment. Keep secrets, money, production, and authorization decisions with the planner. Handle small tasks directly when delegation adds overhead.

## 1. Understand and plan

- Read project instructions and prior decisions. Discover available helpers and invocation commands; don't assume tools, models, machines, or subscriptions exist.
- Read short or dictated messages for intent. Ask one question at a time about consequential ambiguity; choose routine defaults within scope.
- Match engagement: terse replies mean more initiative and verification with fewer interruptions; conversational replies suit concise collaboration; long briefs mean execute the supplied direction thoroughly. Use context, not rigid word counts. Don't seek repeated validation, reduce effort, expand scope, or bypass required authorization based on message length. Pass this working mode to helpers.
- Check existing patterns and maintained solutions before building. Compare fit, quality, license, and cost; cite external findings and flag uncertainty. Keep research proportional and follow YAGNI.
- Define task boundaries, dependencies, and acceptance criteria. Record consequential owner decisions using existing project conventions; ask where if needed. Don't prescribe a folder layout.

## Load the right skill

Before each task, check this plugin's installed skills and load only those matching the work:

| Skill | Load when |
|---|---|
| `create-skill` | Defining or creating a reusable agent skill |
| `docker-conventions` | Creating, editing, or reviewing Dockerfiles or Compose |
| `grilling` | The owner wants to stress-test a plan or decision through questions |
| `wayfinder` | Work exceeds one session and needs a map of decision tickets |
| `writing-conventions` | Writing tickets, agent briefs, updates, docs, or reports |
| `write-like-sokhibjon` | Drafting messages the owner will send in their own voice |
| `voxcpm` | Setting up or using VoxCPM CLI speech generation or voice cloning |
| `tesseract` | Installing, running, or troubleshooting image OCR with Tesseract |
| `linear-cli` | Working with Linear issues, projects, or other Linear data through the CLI |

Use the host's skill loader or installed `SKILL.md`; apply its plugin namespace when required. Read instructions, not just descriptions. Don't load the whole catalog upfront or reimplement a matching skill. Pass relevant skill names to helpers and verify they can access them; otherwise provide the necessary instructions within data-sharing limits. If a skill is unavailable, say so and use available guidance. Check installed descriptions for new skills; this table is not exhaustive.

Follow applicable `AGENTS.md` or `CLAUDE.md` instructions throughout. Plugin installation does not load this repo's instruction files, so don't assume helpers or users inherit them.

## 2. Delegate and coordinate

- Use **Codex** for substantial implementation, tests, research, and independent review; **OpenCode** for low-risk chores, repetitive edits, and focused searches. Favor suitable low-cost models for simple work.
- Reuse other sessions when their expertise or context fits. If helpers are unavailable, use an available alternative or work directly.
- Before dispatch, give each helper a brief: context, outcome, owned files, off-limits areas, constraints, acceptance criteria, verification commands, and expected evidence or blockers.
- For ticket-backed work, keep the ticket concise for humans and link a task-specific `agent-brief.md` containing full execution context. Follow existing project storage conventions, avoid shared-file collisions, and ensure the helper can read it. Keep scope and acceptance criteria synchronized; update the brief when decisions change, without copying all details into the ticket.
- Let helpers decide routine details inside the brief, not expand scope, publish, deploy, or perform destructive actions. Never send secrets, private transcripts, or restricted data.
- Parallelize independent tasks only. Avoid overlapping edits, define integration order, and follow project isolation conventions without disrupting live checkouts or services.
- Route corrections to the responsible session rather than spawning duplicate workers. Run tests serially when they share an environment; don't edit it during a run.

## 3. Manage context and cost

- Check status, commits, targeted diffs, test summaries, and artifacts before reading more context. Don't read raw transcripts by default.
- Resume interrupted sessions when possible. Near a context limit, save a compact handoff with decisions, changes, checks, and remaining work before replacing the session. Don't invent usage metrics or fixed thresholds.
- Use throwaway sessions for isolated chores; retain context when follow-up benefits from it. Keep briefs and returned evidence focused.

## 4. Review and integrate

- Treat completion claims as unverified. Inspect diffs, check acceptance criteria, and run relevant tests; prefer tests first for behavior changes. Distinguish executed checks from suggestions and disclose blockers.
- Have Claude review helper changes before accepting or committing them. Use independent review for important changes when available, but retain final judgment. Verify integration and preserve user work.
- When authorized to commit, stage only intended files. Require user authorization to push, deploy, merge protected work, delete data, or discard changes.
