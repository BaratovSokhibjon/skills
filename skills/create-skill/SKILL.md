---
name: create-skill
description: Turn a repeatable workflow into an agent skill. Interview the user about missing requirements, write the agreed skill, and verify its package and behavior. For always-on preferences, agent creation, or plugin setup, use the corresponding configuration workflow.
---

# Create a reusable skill

Start from the conversation. Identify the recurring task, when it should trigger, inputs, tools, expected result, constraints, and a realistic success or failure case. If the request is for a standing preference, explain how always-loaded instructions differ from a skill.

## Settle the brief

When a consequential detail is missing, ask **one question and wait**. Start with a recent example if the task is vague. Offer choices if that helps. Reuse supplied details, choose reversible defaults, and narrow unrelated jobs with the user. Terse replies call for initiative; a complete brief can go straight to writing.

Summarize the proposed name, purpose, triggers, inputs, output, and boundaries. Confirm once if creation is still awaiting approval. Use the requested destination or repo convention; ask if neither establishes it. Inspect an existing skill before editing. If a proposed new skill collides with user work, offer a distinct name or ask before replacing it. Short replies do not authorize an overwrite or publication.

## Write the package

- Create `<skill-name>/SKILL.md`. Match the YAML `name` to its directory: 1–64 lowercase letters, digits or hyphens, without consecutive or edge hyphens. Use a unique name. Write a third-person `description` within 1,024 characters that identifies the user intent and distinguishes likely near-misses.
- Put shared decisions and constraints in the body. Use ordered steps where sequence matters. State what to do with missing inputs, which actions need approval, and how to recognize completion. For user choices specify selectable, unnumbered options in the host ask tool.
- Keep the body under 500 lines. Link optional details directly in `references/`, templates in `assets/`, and small deterministic operations in `scripts/` only when useful. Use relative forward-slash links and state when to read each file. For scripts include prerequisites, invocation, output, and failure recovery.
- Follow the repo’s catalog conventions. Include only resources the workflow uses. Keep credentials, private history, and unapproved personal examples out of the package.

## Verify and hand back

Parse frontmatter, check unique names and length limits, resolve links, and run repo validators. Surface an existing name mismatch before renaming. Walk through a normal request and a failure involving a missing input or tool.

Propose three matching prompts and three plausible near-misses for description-only selection. Define observable workflow checks. With authorization, evaluate the same inputs with and without the skill and revise from failures. For a rewrite, identify the old behaviors to preserve and any intended changes. With authorization, run the same realistic requests against both revisions in fresh sessions with equivalent tools and inputs. Check the resulting artifacts or tool actions against the acceptance criteria. For a recurring failure, reproduce it in a disposable example, verify the check fails for the expected reason, then verify the corrected example passes.

Report the path, checks actually performed, and remaining uncertainty. Commit, publish, or install globally only when requested.

Adapted from [Skills best practices](https://github.com/mgechev/skills-best-practices).

## Questions and first use

Use the host’s ask tool for questions. Give choices unnumbered selectable labels, recommendation first. Use free text for open questions. In chat fallback, number the choices.

On first use with no known preference, separately offer “Yes, enable for future sessions” or “No thanks, I’ll ask when needed” in the ask tool. Only an explicit yes authorizes adding one matching-use sentence to user-level instructions (project-level if requested). On decline or without the tool, leave instructions alone.
