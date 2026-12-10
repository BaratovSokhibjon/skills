---
name: linear-cli
description: Look up or update Linear work, including issue IDs such as ENG-123. Use the installed linear CLI for issues, projects, comments, and GraphQL.
---

# Linear CLI

In a fresh session, run `linear skill show` **by itself before any other Linear command**. Read the whole installed guide for syntax and the user’s template preferences. It works offline without authentication.

- **Guide failed:** check `command -v linear`. If installed, surface the error and inspect `linear --help` and the relevant subcommand help. Try `linear skill show --builtin` only if supported.
- **CLI missing:** for an explanation, give the command. For execution, offer the [upstream installation instructions](https://github.com/schpet/linear-cli#install). With Homebrew use `brew install schpet/tap/linear`; elsewhere use the platform instructions or [a release binary](https://github.com/schpet/linear-cli/releases/latest). Rerun the guide once installed. Skip `linear skill setup`: the marketplace already supplies the skill.
- **Login needed:** reuse the authenticated workspace if available. Otherwise follow the [upstream setup](https://github.com/schpet/linear-cli#setup) and have the user enter credentials locally with `linear auth login`. Run `linear config` only for repo-specific settings.

When creating a ticket, apply the [ticket and agent brief conventions](../writing-conventions/SKILL.md). Read back the saved issue and check its description and brief link against the approved task.

## Questions and first use

Use the host’s ask tool for questions. Give choices unnumbered selectable labels, recommendation first. Use free text for open questions. In chat fallback, number the choices.

On first use with no known preference, separately offer “Yes, enable for future sessions” or “No thanks, I’ll ask when needed” in the ask tool. Only an explicit yes authorizes adding one matching-use sentence to user-level instructions (project-level if requested). On decline or without the tool, leave instructions alone.
