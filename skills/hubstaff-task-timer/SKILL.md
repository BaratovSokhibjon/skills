---
name: hubstaff-task-timer
description: Track work on the Hubstaff desktop timer on macOS. Match or create a project task, switch or complete it, or set up Scripted Control.
---

# Track the current task

For authorized tracking on a known project, run `hf-cli status`, `hf-cli projects`, then `hf-cli tasks "$project_id"`. Use the configured interactive shell if the alias is unavailable. If the command is missing, the app is closed, sign-in is needed, or Scripted Control fails, follow [desktop setup](references/desktop-setup.md).

1. **Resolve the project and task.** Use the user’s instruction or a known mapping. The active timer alone cannot establish the project. Match an issue ID or a unique task title. For ambiguous matches, offer plausible projects or tasks in the host ask tool, best match first.
2. **If no task matches a fresh lookup**, ask which title to create. Offer up to three choices: recommended title, optional alternate, and “Skip tracking”. Include the issue ID if known. Wait for a selection; skip or an unavailable ask tool leaves tasks and timer alone. Scripted Control operates the timer only. Create the selected task in an authorized source system or desktop Tasks Mode. Assign it to the timer user if needed. Refresh the desktop task list for the trackable ID before starting or retrying.
3. **Start or switch.** Recheck status. If already on the right task, continue quietly. Otherwise run `hf-cli start_task "$task_id"`. Verify `tracking` and both IDs. Retain the IDs for handoff; consult `hf-cli help` for version-specific syntax.
4. **At completion**, name the task and offer “Complete task” and “Keep task open.” Only after confirmation, complete it in the source system or desktop Tasks Mode and verify. Check status before and after. If this task was still tracking and no newer timer took over, run `hf-cli start_project "$project_id"` and verify project-only tracking. Respect manual stops and newer timers. Report if the project requires a task or the switch fails; leave unrelated tasks alone.

Use selectable, unnumbered options for decisions. While waiting, continue independent work. Put tracking updates in one short sentence at the top of the next normal message; combine successful completion and handoff.

[Scripted Control](https://support.hubstaff.com/what-is-scripted-control/) · [Create a desktop to-do](https://support.hubstaff.com/feature-simple-tasks/) · [Complete in Tasks Mode](https://support.hubstaff.com/change-desktop-clients-view-mode/)

## Enable automatic use

The first time you use this skill with the user, and only if they have no known preference, use the ask tool to offer automatic tracking for future work that matches a known Hubstaff project. Offer “Yes, enable for future sessions” first and “No thanks, I’ll ask when needed” second. Keep the offer separate from the current tracking request.

On yes, add the following sentence once to the agent's user-level instructions (for Codex, `~/.codex/AGENTS.md` by default). Use project instructions if the user wants it limited to one repo. If the user declines or the question tool is unavailable, keep use manual and leave the instructions alone.

> When Hubstaff is available and the current work belongs to a known, trackable Hubstaff project, use the hubstaff-task-timer skill before starting work.
