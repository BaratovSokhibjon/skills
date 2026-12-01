---
name: linear-cli
description: Use the linear CLI to find, create and update Linear issues, comments, projects, cycles, documents and labels, and to call Linear's GraphQL API. Use when working in Linear or with an issue ID such as ENG-123.
---

# Linear CLI

## Load the installed guide

Run `linear skill show` on its own before any other `linear` command in the session. Read the full output and follow it. The guide comes from the installed CLI and requires no authentication or network access.

If it fails, check `command -v linear`. If the executable is available, report the guide error and use `linear --help` and the relevant `linear <command> --help` to see what this version supports. If the installed help supports `linear skill show --builtin`, use it to recover from a guide configuration error.

## Set up a missing CLI

If `linear` is missing from PATH, share the [upstream Linear CLI installation guide](https://github.com/schpet/linear-cli#install) and offer to install it if the task needs it. For a command explanation, provide instructions without installing anything.

On macOS with Homebrew, use `brew install schpet/tap/linear`. On other setups, use the upstream instructions or a matching binary from the [releases page](https://github.com/schpet/linear-cli/releases/latest). Once the executable is on PATH, rerun `linear skill show`. This marketplace already supplies the skill, so skip `linear skill setup`.

## Authenticate when needed

Reuse an existing authenticated workspace. If authentication is missing, follow the installed guide or the [upstream setup instructions](https://github.com/schpet/linear-cli#setup). For API key login, have the user enter the key locally with `linear auth login` and keep it out of chat. Use `linear config` only when the workflow needs repository settings.
