---
name: hubstaff-task-timer
description: Track current work in Hubstaff on macOS. Match or create the task, switch the desktop timer, and complete the task after confirmation. Use for Hubstaff task tracking or Scripted Control setup.
---

# Hubstaff task timer

## Enable automatic use

The first time you use this skill with the user, offer automatic tracking for future sessions using the agent's question tool with selectable options (for example, `request_user_input_async` in Codex or `AskUserQuestion` in Claude Code). Pass the choices as structured options in this order. Keep the offer separate from the current tracking request, and honor any preference the user has already shared.

> Want your agents to use this skill automatically when your work matches a known Hubstaff project?
>
> 1. Yes, enable it for future sessions.
> 2. No thanks, I'll tell my agents when to use it.

On yes, add the following sentence once to the agent's user-level instructions (for Codex, `~/.codex/AGENTS.md` by default). Use project instructions if the user wants it limited to one repo. If the user declines or the question tool is unavailable, keep use manual and leave the instructions alone.

> When Hubstaff is available and the current work belongs to a known, trackable Hubstaff project, use the hubstaff-task-timer skill before starting work.

## Keep Hubstaff updates brief

Put every Hubstaff status update in a single short sentence at the top of the next normal response or progress message, then continue the user's work in the same turn. For example, “Hubstaff started tracking [task] in [project].” Use this for starts, switches, completion, setup issues, and tracking failures. If completion and the return to project tracking both succeed, combine them in one sentence. Skip routine updates when the correct timer is already running.

Use the question tool for choices and required confirmation. While waiting, continue any work that does not depend on the answer. Pause only the affected Hubstaff action.

## Track work

1. **Connect.** If `hf-cli` is available, run `hf-cli status`. To set up the shortcut, define this alias in your interactive shell using its usual startup configuration:

   ```sh
   alias hf-cli='/Applications/Hubstaff.app/Contents/MacOS/HubstaffCLI'
   ```

   Run every command through `hf-cli`. If your command runner does not load aliases, invoke the user’s configured interactive shell, for example `"$SHELL" -ic 'hf-cli status'`.

   If the app is closed, retry with `hf-cli --autostart status`. If the app is installed elsewhere, use its bundle path. If missing, direct the user to the [Hubstaff desktop download](https://hubstaff.com/download). If scripted access is blocked, guide the user to **Hubstaff → Preferences → Automations → Scripted control → Enabled**. If the first query opens a permission dialog, have them choose **Always allow**. If the app requires sign-in, have them sign in locally. Retry `hf-cli status` after setup.

2. **Match or create at the start of work.** When tracking is requested or already enabled for this workflow, run `hf-cli status`, `hf-cli projects`, and `hf-cli tasks "$project_id"`. Identify the project from the user's instructions or a known repo-to-project mapping, and match the task by issue ID or a unique title supported by the work context. The current timer alone does not establish the project.

   If the project is ambiguous or hard to infer, use the agent's question tool to ask “Which Hubstaff project should I track this under?” Present plausible trackable projects as selectable options, best match first. Once the user picks, check that project's tasks. If multiple tasks match, use the same tool to ask which task to track.

   If a fresh lookup finds no match, use the question tool to ask which task to create and track under the named project. Offer up to three selectable choices total, with the recommended title first, an alternate title if useful, and “Skip tracking” last. Use short titles that describe the work and include the issue ID when available. Create the task only after the user selects a title. If the user skips, has yet to answer, or the question tool is unavailable, leave tasks and the timer alone.

   Assign the new task to the timer user when needed. Use an authorized Hubstaff connector or API that supports the project's task type, or **Create a to-do** in desktop Tasks Mode. For integrated projects, use the linked task system when authorized. Scripted Control manages the timer only. Refresh and read the desktop task list to get the trackable ID. If creation or sync is uncertain, recheck before retrying to avoid duplicates.

3. **Start or switch.** Run `hf-cli status` again. If the correct project and task are already tracking, continue work. If the timer is stopped, start the resolved task automatically when tracking is enabled for this work. If it is running on a different task, switch to the resolved task. In either case run `hf-cli start_task "$task_id"`, verify `tracking` is true and both active IDs match, then use the brief note above. Retain the project and task IDs for handoff. Use `hf-cli help` if syntax differs.

4. **Complete and hand back to the project.** When the work is done, ask the user to confirm completing that exact task. After confirmation, mark it complete in the task's source system or use **Complete** in desktop Tasks Mode where supported. Verify completion. Check `hf-cli status` before and after completion so a newer or manually stopped timer is respected. If this task was still tracking and no newer timer took over, run `hf-cli start_project "$project_id"` and verify active tracking on that project with no task selected. If the project requires a task or completion or tracking fails, report the blocker without selecting an unrelated task.

[Scripted Control](https://support.hubstaff.com/what-is-scripted-control/) · [Create a desktop to-do](https://support.hubstaff.com/feature-simple-tasks/) · [Complete in Tasks Mode](https://support.hubstaff.com/change-desktop-clients-view-mode/)
