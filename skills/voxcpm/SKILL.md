---
name: voxcpm
description: Generate speech with the VoxCPM CLI. Design a voice, clone from a reference recording, or troubleshoot local setup and generation. Python API and web demo requests are outside this CLI workflow.
---

# Generate speech with VoxCPM

Use the installed CLI for synthesis, including batches. If it lacks a requested feature, explain the limitation before changing interfaces. For an explanation, show the command. For generation, establish the text, output path, and any reference audio. Check the installed subcommand help and output collisions. Explain the multi-GB automatic model download before first generation. Use the CLI’s VoxCPM2 default unless another checkpoint is requested.

**Speech or voice design.** Put an optional English or Chinese voice direction in parentheses before the text:

```sh
voxcpm design --text "Hello team" --output hello.wav
voxcpm design --text "(A warm, calm narrator)Welcome back." --output narration.wav
```

**Reference cloning.** For VoxCPM2, use an existing recording the user owns or has permission to use. Prefer a clean 5–30 second sample. Reuse it across clips for consistent timbre; design prompts alone can vary.

```sh
voxcpm clone --text "Welcome back." --reference-audio speaker.wav --output cloned.wav
```

Add `--denoise` only for a noisy reference; the 16 kHz preprocessing can change timbre. Check installed help for transcript conditioning or older checkpoints. Pass user text and paths as literal arguments.

For **installation, device selection, compilation failures, file-based or long inputs, or quality problems**, read [setup and troubleshooting](references/setup-and-troubleshooting.md). Give one step at a time when the user is doing the setup.

After generating, verify the file is nonempty and, where available, inspect readability and positive duration with an existing audio tool. Report the command, output path, and whether playback was checked.

## Questions and first use

Use the host’s ask tool for questions. Give choices unnumbered selectable labels, recommendation first. Use free text for open questions. In chat fallback, number the choices.

On first use with no known preference, separately offer “Yes, enable for future sessions” or “No thanks, I’ll ask when needed” in the ask tool. Only an explicit yes authorizes adding one matching-use sentence to user-level instructions (project-level if requested). On decline or without the tool, leave instructions alone.
