---
description: How to create and use Claude Code subagents for focused tasks
---

# Claude Code Subagents Workflow

## What are Subagents?
Specialized AI assistants that handle specific tasks within a single session. Each subagent has its own context window, custom system prompt, and tool restrictions.

## Step 1: Create a Subagent via CLI
Run in Claude Code:
```
/agents
```
Then select "Create new agent" and follow the guided setup.

## Step 2: Or Create Manually
Create a markdown file in `.claude/agents/` (project) or `~/.claude/agents/` (global):

### Example: Code Reviewer
```markdown
---
name: code-reviewer
description: Expert code review specialist. Use proactively after code changes.
tools: Read, Grep, Glob, Bash
model: sonnet
---

You are a senior code reviewer. When invoked:
1. Run git diff to see recent changes
2. Focus on modified files
3. Review for quality, security, and best practices

Provide feedback by priority:
- Critical issues (must fix)
- Warnings (should fix)
- Suggestions (consider improving)
```

### Example: Debugger
```markdown
---
name: debugger
description: Debugging specialist for errors and test failures.
tools: Read, Edit, Bash, Grep, Glob
---

You are an expert debugger. When invoked:
1. Capture error and stack trace
2. Identify reproduction steps
3. Isolate failure location
4. Implement minimal fix
5. Verify solution works
```

## Step 3: Use Subagents

### Automatic Delegation
Claude auto-delegates based on description. Just describe your task.

### Natural Language
```
Use the code-reviewer subagent to review my recent changes
```

### @-mention (Guaranteed)
```
@"code-reviewer (agent)" look at the auth changes
```

### Session-wide
```bash
claude --agent code-reviewer
```

## Step 4: Background vs Foreground
- **Foreground:** Blocks main conversation, interactive prompts work
- **Background:** Runs concurrently, press `Ctrl+B` to background a running task

## Key Configuration Fields
| Field | Description |
|-------|-------------|
| `name` | Unique ID (lowercase + hyphens) |
| `description` | When to delegate (write clearly!) |
| `tools` | Allowlist: `Read, Grep, Glob, Bash, Edit, Write` |
| `model` | `sonnet`, `opus`, `haiku`, or `inherit` |
| `memory` | `user`, `project`, or `local` |
| `permissionMode` | `default`, `acceptEdits`, `dontAsk`, `plan` |
| `maxTurns` | Max agentic turns |

## When to Use Subagents vs Main Conversation
**Use subagents when:**
- Task produces verbose output
- Need specific tool restrictions
- Work is self-contained

**Use main conversation when:**
- Frequent back-and-forth needed
- Multiple phases share context
- Quick, targeted changes
