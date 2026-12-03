# Connect to Scripted Control

If `hf-cli` is available, run `hf-cli status`. To set up the shortcut, define this alias in your interactive shell using its usual startup configuration:

```sh
alias hf-cli='/Applications/Hubstaff.app/Contents/MacOS/HubstaffCLI'
```

Run every command through `hf-cli`. If your command runner does not load aliases, invoke the user’s configured interactive shell, for example `"$SHELL" -ic 'hf-cli status'`.

If the app is closed, retry with `hf-cli --autostart status`. If the app is installed elsewhere, use its bundle path. If missing, direct the user to the [Hubstaff desktop download](https://hubstaff.com/download). If scripted access is blocked, guide the user to **Hubstaff → Preferences → Automations → Scripted control → Enabled**. If the first query opens a permission dialog, have them choose **Always allow**. If the app requires sign-in, have them sign in locally. Retry `hf-cli status` after setup.
