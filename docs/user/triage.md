# Debug with your agent

Let your own coding agent investigate a T3 Code problem—reading local logs/state, inspecting the source for your installed version, checking known issues, and helping draft a GitHub issue. The agent always asks before applying fixes or posting anything.

## In the app

Click **Help** (the question mark at the bottom of the sidebar) and choose **Debug with your agent**. On mobile, it is under **Help** at the end of **Settings**. You can also run it from the command palette (`Cmd/Ctrl+K`) or the desktop app's **Help** menu.

A no-project thread opens on the active machine with the triage playbook attached—pick any provider, describe the problem, and send.

## In a terminal

If the app won't start, the machine is offline, or in-app triage fails, run this on that machine:

```sh
npx t3 triage
# Or choose a specific CLI agent and model:
npx t3 triage --agent codex --model <model-id>
npx t3 triage --agent antigravity
```

Supports Claude Code, Codex, and standalone Antigravity (`agy` on `PATH` with its own sign-in; T3's managed ACP runtime does not include the standalone terminal CLI).
