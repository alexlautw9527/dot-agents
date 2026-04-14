---
name: checkpoint-handoff
description: Use when context may be truncated, compacted, or reset soon, work is still in progress, tasks are switching, or a session handoff is needed so another session or agent can resume immediately
---

# Checkpoint Handoff

Checkpoint handoff is a context-preservation workflow for unfinished work. It creates one canonical resume point so the next session, agent, or future self can continue without reconstructing fragile context from memory.

The handoff must be future-oriented. Keep unfinished work, unresolved decisions, user priorities, failed approaches, and working state. Remove completed or irrelevant items.

```text
NO SESSION TRANSITION WITHOUT A VERIFIED CANONICAL HANDOFF.
```

Violating the letter of this rule is violating the spirit of this rule.

<HARD-GATE>
Do NOT compact, reset, switch tasks, end the session, or hand work to another agent until the current handoff has been updated and the Preservation Gate has passed.
This applies even when the user asks for brevity, the task feels small, or another writable path looks more convenient.
The first required read is `.agents/memory/session-handoff-LATEST.md` if it exists. Do not rewrite the handoff from memory.
</HARD-GATE>

## Entry Flow

```dot
digraph entry_flow {
    "Start" [shape=doublecircle];
    "Invoked without arguments\nor clear task context?" [shape=diamond];
    "Present 3-option menu\nand wait for choice" [shape=box];
    "User choice?" [shape=diamond];
    "Read handoff file\nDisplay contents — no edit" [shape=box];
    "Confirm once\nClear or delete file" [shape=box];
    "Ask: full update or\nfocus on specific aspect?" [shape=box];
    "Proceed to checklist" [shape=box];
    "Done (read)" [shape=doublecircle];
    "Done (clear)" [shape=doublecircle];

    "Start" -> "Invoked without arguments\nor clear task context?";
    "Invoked without arguments\nor clear task context?" -> "Present 3-option menu\nand wait for choice" [label="yes"];
    "Invoked without arguments\nor clear task context?" -> "Proceed to checklist" [label="no — has args or task context"];
    "Present 3-option menu\nand wait for choice" -> "User choice?";
    "User choice?" -> "Read handoff file\nDisplay contents — no edit" [label="1 讀取"];
    "User choice?" -> "Confirm once\nClear or delete file" [label="2 清空"];
    "User choice?" -> "Ask: full update or\nfocus on specific aspect?" [label="3 更新"];
    "Read handoff file\nDisplay contents — no edit" -> "Done (read)";
    "Confirm once\nClear or delete file" -> "Done (clear)";
    "Ask: full update or\nfocus on specific aspect?" -> "Proceed to checklist";
}
```

**When invoked without arguments or task context**, present the following menu and wait for the user's choice before proceeding:

```
請選擇操作：
1. 單純讀取 handoff — 讀取並顯示現有 handoff 內容，不做任何修改
2. 清空 handoff — 刪除現有 handoff 檔案內容（保留空白或刪除）
3. 更新 handoff — 根據目前對話內容更新（可選擇全面更新或只著重特定點）
```

Handle each choice as follows:

- **Choice 1 (讀取):** Read `.agents/memory/session-handoff-LATEST.md` and display its full contents. Do not modify the file.
- **Choice 2 (清空):** Confirm with the user once, then overwrite the file with an empty state or delete it. Do not run the Preservation Gate.
- **Choice 3 (更新):** Ask whether to update from all conversation context or focus on a specific aspect, then continue with the full checklist below.

If the skill is invoked **with arguments or in a clear task context** (e.g., mid-session handoff, agent switch, pre-compact), skip this menu and proceed directly to the checklist.

## When to Use

```dot
digraph when_to_use {
    "Need a resume point?" [shape=diamond];
    "Context may be truncated, compacted, or reset?" [shape=diamond];
    "Work is still in progress?" [shape=diamond];
    "Task or agent is switching?" [shape=diamond];
    "Built-in handoff already updated?" [shape=diamond];
    "Use checkpoint-handoff" [shape=box];
    "Do not use this skill" [shape=doublecircle];

    "Need a resume point?" -> "Do not use this skill" [label="no"];
    "Need a resume point?" -> "Context may be truncated, compacted, or reset?" [label="yes"];
    "Context may be truncated, compacted, or reset?" -> "Use checkpoint-handoff" [label="yes"];
    "Context may be truncated, compacted, or reset?" -> "Work is still in progress?" [label="no"];
    "Work is still in progress?" -> "Use checkpoint-handoff" [label="yes"];
    "Work is still in progress?" -> "Task or agent is switching?" [label="no"];
    "Task or agent is switching?" -> "Use checkpoint-handoff" [label="yes"];
    "Task or agent is switching?" -> "Built-in handoff already updated?" [label="no"];
    "Built-in handoff already updated?" -> "Do not use this skill" [label="yes"];
    "Built-in handoff already updated?" -> "Use checkpoint-handoff" [label="no"];
}
```

Use this skill when:
- The context window is getting full and truncation, compaction, or reset may happen soon
- Work is mid-stream and must survive a session transition
- The conversation is switching tasks and the current task still needs a clean resume point
- Another agent or a future session may need to continue the work
- Important debugging context, failed attempts, or user priorities would be expensive to rediscover

Do not use this skill when:
- The task is fully complete and no continuation is needed
- The remaining context can be recovered from the codebase in a few minutes
- A stronger built-in handoff mechanism already exists and has already been updated

## Status Codes

| Code | Meaning | Next Action |
|------|---------|-------------|
| HANDOFF_REQUIRED | Trigger conditions matched | Start the checklist from Step 1 |
| HANDOFF_UPDATED | Canonical handoff file rewritten | Run the Preservation Gate |
| GATE_FAIL | One or more preservation checks failed | Fix the missing context, then re-run the gate |
| GATE_PASS | Preservation Gate passed | Report the handoff path and proceed with the session transition |
| BLOCKED | Canonical path or required context is unknown | Surface the blocker explicitly instead of guessing |

## Quick Reference

- Read the current handoff first: open `.agents/memory/session-handoff-LATEST.md` before any update if it exists
- Canonical handoff file: `.agents/memory/session-handoff-LATEST.md`
- Output language: ask whether the user wants Chinese or English; default to Chinese if no preference is given
- One file only: never create `v2`, `v3`, or dated handoff variants
- Keep only unfinished work: remove completed items
- Preserve fragile reasoning: decisions, blockers, failed approaches, priorities
- Record related files when they matter for continuation, especially SKILL files, MCP resources, and other resume-critical artifacts
- Read the old handoff before updating it
- Verify preservation before reset, compaction, truncation, or agent switch
- When shortening, compress wording instead of dropping resume-critical context
- Checkpoint based on context fragility, not code diff size
- When naming the handoff file, use the literal canonical path `.agents/memory/session-handoff-LATEST.md`

## Checklist

Create a TodoWrite task for each item below and complete them in order:

1. **Confirm applicability** — check the When to Use flowchart and report `HANDOFF_REQUIRED` or stop before any rewrite.
2. **Confirm output language** — ask whether the handoff should be written in Chinese or English; if the user does not specify, use Chinese by default.
3. **Read the current handoff first** — open `.agents/memory/session-handoff-LATEST.md` before changing anything; if it exists, treat it as the source of truth.
4. **Extract fragile context** — gather unresolved decisions, user priorities, failed approaches, and hidden intent behind in-progress changes.
5. **Record related artifacts** — capture the files, SKILL documents, MCP resources, or other concrete artifacts the next session must read first.
6. **Rewrite the canonical handoff** — keep only unfinished work in the required structure and use the confirmed output language.
7. **Store durable context** — if no persistent memory system exists, place durable preferences and recurring facts in the handoff.
8. **Run the Preservation Gate** — check every gate item and report `GATE_FAIL` or `GATE_PASS`.
9. **Repair and re-check if needed** — on failure, fix the gaps and re-run the gate up to 3 times.
10. **Report the transition** — point to `.agents/memory/session-handoff-LATEST.md` and only then proceed with reset, compaction, or handoff.

## Process

```dot
digraph process {
    rankdir=TB;
    "Start" [shape=doublecircle];
    "Trigger conditions matched?" [shape=diamond];
    "Read canonical handoff if present" [shape=box];
    "Extract fragile context" [shape=box];
    "Rewrite canonical handoff" [shape=box];
    "Run Preservation Gate" [shape=box];
    "Gate passed?" [shape=diamond];
    "Fix missing or weak context" [shape=box];
    "Attempts > 3?" [shape=diamond];
    "Report BLOCKED with exact gap" [shape=box];
    "Report handoff path and transition" [shape=box];
    "Done" [shape=doublecircle];

    "Start" -> "Trigger conditions matched?";
    "Trigger conditions matched?" -> "Done" [label="no"];
    "Trigger conditions matched?" -> "Read canonical handoff if present" [label="yes"];
    "Read canonical handoff if present" -> "Extract fragile context";
    "Extract fragile context" -> "Rewrite canonical handoff";
    "Rewrite canonical handoff" -> "Run Preservation Gate";
    "Run Preservation Gate" -> "Gate passed?";
    "Gate passed?" -> "Report handoff path and transition" [label="yes"];
    "Gate passed?" -> "Fix missing or weak context" [label="no"];
    "Fix missing or weak context" -> "Attempts > 3?";
    "Attempts > 3?" -> "Run Preservation Gate" [label="no, fix and retry"];
    "Attempts > 3?" -> "Report BLOCKED with exact gap" [label="yes"];
    "Report handoff path and transition" -> "Done";
    "Report BLOCKED with exact gap" -> "Done";
}
```

## Implementation

### Phase 1: Extract Critical Context

Extract the information most likely to be lost:
- Unresolved decisions
- User priority signals
- Current mental model of the system
- Failed approaches and why they failed
- In-progress code changes that are not obvious from file diffs alone
- Active blockers, risks, and dependencies
- Related files and artifacts that the next session must open first, especially SKILL files and MCP resources

Prioritize information that cannot be quickly inferred from the repository.

### Phase 1.5: Confirm Output Language

Before writing the handoff:
- Ask whether the user wants the handoff in Chinese or English
- If the user does not answer or has no stated preference, use Chinese by default
- Keep the whole handoff in one language unless specific technical terms must remain in English
- If the user already expressed a language preference in the current session, follow it without asking again

### Phase 2: Update the Single Handoff File

Canonical file: `.agents/memory/session-handoff-LATEST.md`

Rules:
1. Read the existing handoff first if it exists
2. Remove completed items
3. Update in-progress items
4. Add new unfinished items
5. Keep the file future-oriented
6. Do not turn the handoff into a session log
7. Do not keep completed work for reference
8. Do not mention completed items unless their removal changes the meaning of an unfinished item
9. If completed work no longer affects the next step, delete it entirely
10. Use `.agents/memory/session-handoff-LATEST.md` unless the environment explicitly defines a different canonical handoff path
11. Do not invent a new handoff path because another writable directory exists
12. If a different path is required, state the exact environmental reason
13. Do not rewrite the canonical path as an absolute path unless the environment explicitly requires absolute paths
14. If completed items are mentioned only to explain scope cleanup, keep that explanation outside the handoff content
15. Do not mention cleared blockers in the handoff unless they directly change an unfinished next action
16. Prefer silence over cleanup narration: if something is complete or irrelevant, remove it instead of describing its removal
17. Write the handoff in the confirmed output language
18. If no output language was confirmed, write the handoff in Chinese

Required structure:

```markdown
---
name: session-handoff
description: Immediate resume point for the next session or agent. Completed items are removed.
type: project
timestamp: [ISO 8601 or local datetime]
operation: [what checkpoint or transition was performed]
agents: [which agent or agents performed the work]
---

## Current Priorities
1. [Most urgent next action] — include command, file, or entry point if useful
2. [Next action]
3. [...]

## Open Decisions
- [Topic]: [options or tradeoffs] — user preference: [if known]

## Remaining Issues
- [Unresolved bug, blocker, or operational problem]

## System Understanding
- [Important causal relationship, architecture fact, or debugging insight]
- [Failed approach and why it should not be repeated]

## User Priorities
- Highest priority: [what matters most now]
- Friction or dissatisfaction: [what the user wants avoided]

## Resume Notes
- [Anything the next session must read first]

## Related Artifacts
- [Relevant file, SKILL, MCP resource, or other artifact] — [why it matters]
```

Metadata rules:
- `timestamp` must record when the handoff was last updated
- `operation` must state what was done, such as `checkpoint-handoff`, `pre-compact handoff`, or `agent handoff`
- `agents` must identify the acting agent or agents responsible for the work

### Phase 3: Preserve Durable Memory

If the current environment supports persistent memory:
- Store durable user preferences
- Store recurring project facts
- Store important feedback likely to matter again

If the environment does not support persistent memory:
- Record those essentials in the handoff file

Do not assume any specific memory system exists.

### Phase 4: Preservation Gate

The handoff passes only when all six checks below are true:
- Unresolved decisions are recorded
- User priorities and feedback are preserved
- The next session can start from the handoff alone
- In-progress code changes are explained where needed
- Failed approaches are documented to avoid repetition
- The latest user request is either completed or captured
- Related files and artifacts needed for continuation are recorded when they materially matter
- `timestamp`, `operation`, and `agents` are present and accurate

If any check fails, report `GATE_FAIL`, fix the missing context, and re-run the gate.
If the gate still fails after 3 repair attempts, report `BLOCKED` with the exact missing condition.

### Phase 5: Transition

After `GATE_PASS`:
- Tell the user the checkpoint handoff is ready
- Point to `.agents/memory/session-handoff-LATEST.md`
- If the current environment supports compaction, reset, or handoff commands, tell the user to use that mechanism
- Otherwise treat the handoff file as the canonical resume point for the next session or agent

## Common Mistakes

- Writing a retrospective session summary instead of a forward-looking handoff
- Leaving completed items in the handoff file
- Mentioning removed completed items when they no longer affect next actions
- Mentioning cleared blockers when they no longer affect next actions
- Overwriting the old handoff without reading it first
- Listing files without explaining why they matter
- Omitting the concrete files or MCP resources the next session must read first
- Keeping obvious repository facts while losing fragile reasoning
- Assuming a persistent memory system exists in every environment
- Inventing a new handoff path without an explicit environmental reason
- Rewriting the canonical relative path as an absolute path without a real requirement
- Claiming the handoff is ready before the Preservation Gate passes

## Rationalizations

| Excuse | Reality |
|--------|---------|
| "The next session can infer this from the code" | File state rarely preserves failed approaches, user priorities, or debugging causality. |
| "I will write the handoff after the reset" | Context loss happens first. Preservation must happen before the transition. |
| "Keeping completed items is safer" | Completed items bury the real next actions and make the handoff harder to use. |
| "The previous handoff is close enough" | Outdated handoffs cause repeated work and wrong assumptions. |
| "This environment probably has persistent memory" | If the memory system is unclear, record essentials in the handoff file directly. |
| "Another writable directory is fine" | Use the canonical handoff path unless the environment explicitly requires a different one. |
| "Using an absolute path is clearer" | Keep the canonical relative path unless the environment explicitly requires absolute paths. |
| "I should mention removed items for completeness" | Handoff completeness means preserving unfinished work, not narrating what was removed. |
| "I should mention cleared blockers so cleanup is visible" | If a blocker no longer affects unfinished work, remove it instead of narrating its removal. |
| "The gate is obvious, I do not need to run it" | Without an explicit gate pass, missing context is invisible until the next session fails to resume cleanly. |
| "The next session can discover the relevant files itself" | When specific files or MCP resources are critical to resuming, forcing rediscovery wastes time and causes misses. |

## Red Flags

Stop and restart from the checklist if you are thinking:
- "This task is small enough to skip checkpointing"
- "The next session can figure it out"
- "I can compact first and document later"
- "Completed items are useful to keep here"
- "I do not need to read the old handoff"
- "The memory system probably exists"
- "I can use a different path because it looks convenient"
- "I should switch to an absolute path because it looks clearer"
- "I should mention removed items so the next agent sees the cleanup"
- "I should mention cleared blockers so the next agent knows they are gone"
- "The gate will probably pass without checking"
- "The next session can find the relevant SKILL or MCP resource on its own"

## Review Loop

Review target: the updated contents of `.agents/memory/session-handoff-LATEST.md`

Pass criteria:
- All six Preservation Gate checks are explicitly satisfied
- The handoff uses the required section structure
- No completed item or irrelevant blocker remains in the handoff
- The canonical path is still `.agents/memory/session-handoff-LATEST.md`
- The handoff language matches the user's choice, or defaults to Chinese when no choice was given
- Related files and artifacts are listed when they are needed to continue safely

Fail handling:
- Remove the weak or irrelevant content
- Re-add missing fragile context
- Re-run the Preservation Gate

Iteration cap:
- 3 attempts maximum before reporting `BLOCKED`

## Integration

**Called by:** Any workflow that is about to compact, reset, switch tasks, or hand work to another agent
**Pairs with:** superpowers:writing-skills when validating the behavioral reliability of this skill itself
**Leads to:** verification-before-completion or the environment's compaction/reset flow after `GATE_PASS`

**REQUIRED context:** The current task state, the existing handoff if present, and the canonical path `.agents/memory/session-handoff-LATEST.md`
**REQUIRED handoff condition:** Do not transition until `GATE_PASS` is reported
**Do NOT invoke:** skill-flow-optimize during handoff execution, and do not invoke writing-skills as a substitute for the Preservation Gate
