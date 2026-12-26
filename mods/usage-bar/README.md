# usage-bar

A Claude Code mod. It fixes a strip to the top of the terminal with the model, effort, folder, session time, account, weekly and session usage left, prompt cache time left and context used. A small Clawd acts out what the session is doing.

Without `tmux`, or when Claude Code is started directly, the same figures show in the welcome header instead.

It reads the account email from Claude Code's own login record and keeps the last usage reading locally. It sends nothing anywhere.

## Install

Needs Claude Code with mods support, `tmux` and `rsync`. From a checkout of this repository:

```bash
mkdir -p ~/.claude/skills/usage-bar
rsync -a --delete mods/usage-bar/ ~/.claude/skills/usage-bar/
```

Then add this to `~/.zshrc` or `~/.bashrc`, and open a new shell:

```bash
# Claude Code with the usage strip fixed to the top (`command claude` skips it)
claude() {
  local top="$HOME/.claude/skills/usage-bar/bin/claude-top"
  if [[ -x $top ]]; then "$top" "$@"; else command claude "$@"; fi
}
```

To install on another machine over SSH, use `<host>:.claude/skills/usage-bar/` as the `rsync` target.

## Change it

Edit the files here, bump `version` in `.claude-plugin/plugin.json`, then check and install again:

```bash
claude plugin validate mods/usage-bar
claude plugin test mods/usage-bar
```

Clawd's proportions follow [clawd-pet](https://github.com/Revono/clawd-pet) (MIT, (c) 2026 Revono).
