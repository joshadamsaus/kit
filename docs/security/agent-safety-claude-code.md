# Agent Safety: Claude Code

## Purpose

Agents like Claude code can execute code on your device, via tools bundled with the application, which include file CRUD operations and even the ability to run commands via the system shell. This introduces risk that the agent may perform an action that has serious consequences, such as corrupting or deleting a git repository or some other form of irreversible data loss.

This document aims to address this risk via a layered risk reduction process. Also known as the `swiss cheese model` - The more layers we have, the less likely a negative action can slip through all the layers.

No single layer is perfect. Together they make a serious, unrecoverable mistake unlikely.

## Swiss Cheese (Risk Reduction) Layers

| Layer                        | What it gives me                                                                                    |
| ---------------------------- | --------------------------------------------------------------------------------------------------- |
| Observed use                 | No major irreversible mistakes observed after significant personal use                              |
| Semi-mature software         | Large teams are designing the software to actively mitigate any risks of negative agent actions     |
| Accurate models              | Wrong tool calls are less probable                                                                  |
| Auto-mode: Tool call reviews | A second model reviews riskier calls. High risk commands e.g. `git reset --hard` blocked by default |
| Sandbox                      | The OS limits **shell** commands to operate withing confined filesystem (and other) limits.         |
| Permission rules             | Pattern match and block (or ask for permission) for high risk commands                              |
| Branch protection rules      | Main branch: Refuse force pushes and deletion for everyone & PRs only for non-admins                |

## Implementation

Only 3 of the layers require implementation steps, the sandbox, the persmission rules and finally the branch protection rules as follows.

### Sandbox & Permission Rules

Create a `settings.json` in the following location, it applies to every project.

```bash
`~/.claude/settings.json`
```

Add the following details to the file.

See https://code.claude.com/docs/en/settings-reference for setting details.

```json
{
  "blockWritesOutsideWorkingDirectories": true,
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

## Branch Protection Rules

**Creating the rules:** Settings > Rules > Rulesets

Create two rule sets as follows

Turn on "Restrict deletions" and "Block force pushes".

| Ruleset                        | Description                      | Applies to |
| ------------------------------ | -------------------------------- | ---------- |
| main-block-destructive-actions | Block force pushes and deletions | Everyone   |
| main-require-prs               | Require a pull request           | Non-admins |

## Sources

- [Permission modes and auto mode](https://code.claude.com/docs/en/permission-modes)
- [How auto mode was built and tested](https://anthropic.com/engineering/claude-code-auto-mode)
- [Settings reference](https://code.claude.com/docs/en/settings-reference.md)
- [Set up sandboxing](https://code.claude.com/docs/en/sandbox-setup.md)
- [Choosing a sandbox environment](https://code.claude.com/docs/en/sandbox-environments.md)
- [Permission rules](https://code.claude.com/docs/en/permissions.md)
- [GitHub rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)

### To do

- x purpose / problem
- x research
- x options considered
- x solution - layered risk reduction like a layered cheeseboard, the more layers there are the less chance of something getting through
- commit
- double check with llm
- implement
