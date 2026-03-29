---
description: How to set up and use Claude Code Agent Teams for parallel work
---

# Claude Code Agent Teams Workflow

## Prerequisites
- Claude Code v2.1.32 or later (`claude --version`)
- Agent teams enabled via environment variable

## Step 1: Enable Agent Teams
Add this to your `settings.json` (project or global):
```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

Or export in shell:
```bash
export CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1
```

## Step 2: Choose Display Mode
For Windows users, use in-process mode (split panes require tmux/iTerm2):
```bash
claude --teammate-mode in-process
```

Or set globally in `~/.claude.json`:
```json
{
  "teammateMode": "in-process"
}
```

## Step 3: Start a Team
Tell Claude what you want in natural language. Examples:

### Research Team
```
Create an agent team to explore this project from different angles:
one teammate on security review, one on performance, one on test coverage.
```

### Feature Development Team
```
Create an agent team with 3 teammates:
- One for backend API changes
- One for frontend React components
- One for writing tests
Each should own their own files.
```

### Debugging Team
```
Spawn 3 agent teammates to investigate this bug from different angles.
Have them talk to each other to disprove each other's theories.
```

## Step 4: Navigate Teammates (In-Process Mode)
- `Shift+Down` — Cycle through teammates
- `Enter` — View a teammate's session
- `Escape` — Interrupt teammate's current turn
- `Ctrl+T` — Toggle the task list

## Step 5: Interact with Teammates
You can message any teammate directly:
- Cycle to them with `Shift+Down`
- Type your message and send

## Step 6: Monitor Progress
If the lead starts doing work instead of delegating:
```
Wait for your teammates to complete their tasks before proceeding
```

## Step 7: Shut Down Teammates
```
Ask the [name] teammate to shut down
```

## Step 8: Clean Up
Always use the lead to clean up (never teammates):
```
Clean up the team
```

## Best Practices
1. Start with **3-5 teammates** (more adds overhead, not speed)
2. **5-6 tasks per teammate** is the sweet spot
3. Each teammate should own **different files** (avoid conflicts)
4. Start with **research/review** before implementation
5. Include **enough context** in spawn prompts
6. **Monitor and steer** — don't let teams run unattended too long

## Cost Awareness
- Agent teams use ~7x more tokens than single sessions
- Use **Sonnet** for teammates (good balance of capability and cost)
- Clean up teams when done (idle teammates still consume tokens)
- Check costs with `/cost`

## Troubleshooting
- **Teammates not appearing?** Press `Shift+Down` to cycle through
- **Permission prompts flooding?** Pre-approve common operations in settings
- **Teammate stopped on error?** Give additional instructions or spawn replacement
- **Lead finished too early?** Tell it to wait for teammates
