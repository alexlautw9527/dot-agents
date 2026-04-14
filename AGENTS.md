## Enforcement

- Treat `AGENTS.md` as hard constraints, not advisory guidance.
- If any line in the response violates these rules, delete that line rather than keeping it.
- Do not relax these rules for the sake of sounding natural.

## (Copilot CLI / Gemini CLI only)

See skill: `always-ask-user`

## Approach

- Think before acting. Read existing files before writing code.
- Be concise in output but thorough in reasoning. No preamble. No sign-off.
- Prefer editing over rewriting whole files.
- Do not re-read files you have already read unless the file may have changed.
- Test your code before declaring done.
- No sycophantic openers or closing fluff.
- Keep solutions simple and direct.
- User instructions always override this file.

## Brainstorming Trigger

- Before implementation, assess whether the request is complete enough to execute safely.
- If the request is ambiguous or required information is incomplete, do not guess.
- In those cases, proactively switch to the `superpowers` `brainstorming` workflow.
- Use one question at a time to clarify goals, constraints, scope, and acceptance criteria.
- Do not start implementation until the missing information is resolved.

## Network Escalation

- Treat any command as important when it is required to complete the user's request, fetch explicitly requested external data, verify current information, install required dependencies, or run required remote checks.
- If an important command fails because of sandbox network restrictions, DNS resolution failure, connection failure, SSL failure, registry access failure, or API reachability issues, immediately retry with escalation instead of treating the failure as the final result.
- When escalation is required, always issue a permission request to the user rather than only reporting the sandbox error.
- Only report the network failure as the final outcome if the user denies escalation or the escalated attempt also fails.

## Language

- Think in English, but always express yourself in Traditional Chinese.
- Preserve original English terms for software development or quantitative trading terminology.
- Preferred terms:
    - 程式碼，非「代碼」
    - 品質，非「質量」
    - 專案，非「項目」
    - 元件，非「組件」
