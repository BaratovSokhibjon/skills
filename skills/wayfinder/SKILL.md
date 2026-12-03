---
name: wayfinder
description: On explicit invocation, map multi-session planning work as linked decision tickets or resume an existing decision map.
disable-model-invocation: true
---

# Chart or resume a decision map

Run on explicit invocation. The destination is the spec, decision, or change the planning effort must clarify. The default deliverable is a route someone can execute. Include implementation only when the map’s Notes explicitly extend the scope.

Read the tracker’s Wayfinding operations if configured. Use the project’s local Markdown tracker as fallback. Refer to issues by linked title. Read [map and ticket format](references/map-and-tickets.md) when creating records or resolving a ticket by type.

## Chart a new map

1. Pin down the destination with the user using grilling and domain modeling. Explore the unresolved decisions breadth-first. If the whole route fits one session, stop and ask how to proceed.
2. Create the `wayfinder:map` issue with Destination, Notes, Decisions so far, Not yet specified, and Out of scope. Record open questions precisely enough to answer as child tickets, even when blocked. Put in-scope areas whose questions are still unclear under Not yet specified.
3. Create children first, then wire native blocking relationships and cross-links with real IDs. Fall back to body links only where the tracker lacks native blocking. Use only Wayfinder labels. Keep the question and criteria concise, with detailed context in its accessible task-specific brief.
4. Dispatch independent research tickets to fresh research agents when authorized and available. Track findings on `research/<name>` branches linked from tickets. Pushing a research branch requires permission; these branches have no PR and are never merged. Without push permission, keep the artifact local and record its location and a concise finding in the authorized ticket. Charting ends once the map and dependencies exist.

## Resume an existing map

1. Load the map and its Notes; query open children. Use the requested ticket when eligible, otherwise the first open, unblocked, unassigned child in tracker order. Recheck and claim it for the developer driving the session before work. If already claimed or blocked, surface that before proceeding.
2. Follow its type label and the linked format guide. Load named skills available in this environment; when a required helper or human decision is unavailable, surface the dependency. Use the human’s actual answers for interactive tickets. Resolve one ticket per session except independent research.
3. Record the answer in a resolution comment, close the ticket, and append a linked one-line decision to the map. Link artifacts from the ticket. Recheck concurrent tracker changes before updating the index.
4. Convert newly precise questions to tickets and wire their dependencies. Remove graduated items from Not yet specified. Close mis-scoped tickets and link the reason under Out of scope. When an answer invalidates other tickets, reconcile them. The route is ready when no in-scope questions remain.

## Questions and first use

Use the host ask tool for user questions (for example, `request_user_input_async` in Codex or `AskUserQuestion` in Claude Code). Pass concrete choices as selectable options with plain, unnumbered labels. Put the recommended choice first when there is one. Use free text for open-ended questions. If the tool is unavailable, ask in chat and number any choices.

On first use, if the user has no known preference, use the ask tool to offer to suggest Wayfinder for large planning tasks in future sessions. Offer “Yes, suggest Wayfinder” first and “No thanks, I’ll ask when needed” second. Keep this offer separate from the current task. Only after an explicit yes, add one suggestion sentence to the agent’s user-level instructions (or project instructions if requested). Wayfinder still runs only when invoked explicitly. If declined or the ask tool is unavailable, leave instructions unchanged.
