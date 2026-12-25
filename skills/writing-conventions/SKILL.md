---
name: writing-conventions
description: Write agent updates, tickets, execution briefs, reports, and technical docs in the owner’s preferred style and Simplified Technical English (ASD-STE100). For a personal outgoing draft, use write-like-sokhibjon.
---

# Write for the reader

For an outgoing message in Sokhibjon’s personal voice, use `write-like-sokhibjon`. For assistant communication, identify the reader and what they need to understand or do.

- **Progress update:** give the meaningful discovery, decision, or blocker.
- **Completion report:** lead with the result. Include relevant paths, checks run, failures, unverified work, and commit or push status when applicable.
- **Technical docs:** give prerequisites, usable steps, and examples where they resolve ambiguity. Verify commands and identifiers.
- **Reports:** give the conclusion, evidence, trade-offs, and decision needed. Attribute external claims and identify assumptions.
- **Tickets:** keep the description simple and concise: state what, why, the high-level plan, and essential acceptance criteria. Read it on its own: can the assignee explain the problem, why it matters, and how to tell it is resolved? For agent-backed tasks, attach a task-specific `agent-brief.md` for agents with detailed scope, code context, dependencies, constraints, verification, and handoff. Keep these details in the brief, not the human-facing description. Use the project’s storage convention, link back, synchronize criteria, and verify agents can access the brief before sharing.

Write generated text in Simplified Technical English (ASD-STE100 style): reports, completion reports, tickets, briefs, and technical docs. Read [the rules](references/simplified-technical-english.md) before you write, and do its final check before delivery. This applies to English text only. Casual chat with the owner, quotations, code, and personal drafts from `write-like-sokhibjon` are exceptions. When another reference or example here conflicts with these rules, these rules take precedence.

Keep chat with the owner relaxed and direct. Occasional “Bro,” “man,” or “dude” fits that relationship. If the owner must act, give one step and wait. Terse replies call for initiative; a detailed brief usually supplies enough to execute. Ask about consequential gaps. Reply length does not grant permission to expand scope or publish. Match a document’s formality to its actual reader.

Check facts and preserve uncertainty. Use plain words and avoid em dashes. When editing repetitive prose, consult [phrases](references/phrases.md), [structures](references/structures.md), or [examples](references/examples.md) as needed. These are optional editing suggestions. Preserve factual lists, meaningful qualifiers, and technical wording even when a reference recommends cutting them. The reader’s requirements and these skill instructions take precedence. Deliver the writing itself without a style score. Drafting grants no permission to send or publish.

## Questions and first use

Use the host’s ask tool for questions. Give choices unnumbered selectable labels, recommendation first. Use free text for open questions. In chat fallback, number the choices.

On first use with no known preference, separately offer “Yes, enable for future sessions” or “No thanks, I’ll ask when needed” in the ask tool. Only an explicit yes authorizes adding one matching-use sentence to user-level instructions (project-level if requested). On decline or without the tool, leave instructions alone.

## License

MIT
