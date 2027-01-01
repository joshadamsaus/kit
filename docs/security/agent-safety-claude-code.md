---
title: Agent Safety: Claude Code
description: How to minimise the risk of negative actions by Claude Code.
createdAt: "2027-01-01"
updatedAt: "2027-01-01"
version: "1.0.0"
order: 3
authors: [josh]
draft: false
related: []
---

# Agent Safety: Claude Code

## Purpose

Agents like Claude Code can execute code on your device, via tools bundled with the application, which include file CRUD operations and even the ability to run commands via the system shell. This introduces risk that the agent may perform an action that has serious consequences, such as corrupting or deleting a git repository or some other form of irreversible data loss.

This document aims to address this risk via a layered risk reduction process. Also known as the `swiss cheese model` - The more layers we have, the less likely a negative action can slip through all the layers.

No single layer is perfect. Together they make a serious, unrecoverable mistake unlikely.

## Swiss Cheese (Risk Reduction) Layers

| Layer                        | What it gives me                                                                                    |
| ---------------------------- | --------------------------------------------------------------------------------------------------- |
| Observed use                 | No major irreversible mistakes observed after significant personal use                              |
| Semi-mature software         | Large teams are designing the software to actively mitigate any risks of negative agent actions     |
| Accurate models              | Wrong tool calls are less probable                                                                  |
| Auto-mode: Tool call reviews | A second model reviews riskier calls. High risk commands e.g. `git reset --hard` blocked by default |
| Sandbox                      | The OS limits **shell** commands to operate within confined filesystem (and other) limits.          |
| Permission rules             | Pattern match and block (or ask for permission) for high risk commands                              |
| Branch protection rules      | Main branch: Refuse force pushes and deletion for everyone. Non-admins must use PRs                 |

## Implementation

Only 3 of the layers require implementation steps, the sandbox, the permission rules and finally the branch protection rules as follows.

### Sandbox & Permission Rules

Create a `settings.json` in the following location, it applies to every project. If the file already exists, merge these settings into it. Restart Claude Code afterwards.

```text
~/.claude/settings.json
```

Add the following details to the file.

See https://code.claude.com/docs/en/settings-reference for setting details.

The `denyWrite` wildcards only work on macOS. On Linux or WSL2, remove them and put `"denyWrite": ["./.git"]` under `sandbox.filesystem` in each project's `.claude/settings.local.json`.

```json
{
  "sandbox": {
    "enabled": true,
    "allowUnsandboxedCommands": false,
    "failIfUnavailable": true,
    "excludedCommands": [
      "gh api *",
      "gh search *",
      "gh repo view *",
      "gh pr view *"
    ],
    "filesystem": {
      "allowWrite": [],
      "denyWrite": ["~/**/.git", "~/**/.git/**"]
    }
  },
  "permissions": {
    "blockWritesOutsideWorkingDirectories": true,
    "deny": [
      "Edit(~/**/.git/**)",
      "Bash(git add *)",
      "Bash(git commit *)",
      "Bash(git checkout *)",
      "Bash(git switch *)",
      "Bash(git restore *)",
      "Bash(git stash *)",
      "Bash(git reset *)",
      "Bash(git clean *)",
      "Bash(git push *--force*)",
      "Bash(git push -f *)",
      "Bash(git push * -f)",
      "Bash(git push * -f *)",
      "Bash(gh api -X*)",
      "Bash(gh api * -X*)",
      "Bash(gh api *--method*)",
      "Bash(gh api -f*)",
      "Bash(gh api * -f*)",
      "Bash(gh api -F*)",
      "Bash(gh api * -F*)",
      "Bash(gh api *--field*)",
      "Bash(gh api *--raw-field*)",
      "Bash(gh api *--input*)",
      "Bash(gh api *graphql*)",
      "Bash(gh auth *)",
      "Bash(gh repo edit *)",
      "Bash(gh repo delete *)",
      "Bash(gh pr merge *--admin*)",
      "Bash(gh alias *)",
      "Bash(gh extension *)"
    ],
    "ask": ["Bash(git push *)"]
  }
}
```

You may find this too restrictive, in that case you can add additional bypasses to the excluded commands lists for common operations your agent may want to perform for known safe scripts and commands in your repo as follows.

```json
{
  "sandbox": {
    ...
    "excludedCommands": [
      ...,
      "pnpm test:e2e",
      "pnpm test:e2e *"
    ],
  }
}
```

### Branch Protection Rules

**Creating the rules:** Settings > Rules > Rulesets

Create two branch rulesets. For each, set enforcement to **Active** and target the default branch.

| Ruleset                        | Rules to turn on                              | Bypass list      | Applies to |
| ------------------------------ | --------------------------------------------- | ---------------- | ---------- |
| main-block-destructive-actions | "Restrict deletions" and "Block force pushes" | Empty            | Everyone   |
| main-require-prs               | "Require a pull request before merging"       | Repository admin | Non-admins |

## Sources

- [Permission modes and auto mode](https://code.claude.com/docs/en/permission-modes)
- [How auto mode was built and tested](https://anthropic.com/engineering/claude-code-auto-mode)
- [Settings reference](https://code.claude.com/docs/en/settings-reference.md)
- [Set up sandboxing](https://code.claude.com/docs/en/sandbox-setup.md)
- [Choosing a sandbox environment](https://code.claude.com/docs/en/sandbox-environments.md)
- [Permission rules](https://code.claude.com/docs/en/permissions.md)
- [GitHub rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)
