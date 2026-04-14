
## 推薦的 skill

- [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman)
- [obra/superpowers](https://github.com/obra/superpowers)
- [openclaw/acpx](https://github.com/openclaw/acpx)
- [vercel-labs/agent-browser](https://github.com/vercel-labs/agent-browser)
- [figma-implement-design](https://github.com/openai/skills/blob/main/skills/.curated/figma-implement-design/SKILL.md)
- [Humanizer-zh-TW](https://github.com/kevintsai1202/Humanizer-zh-TW)

## 依賴項

- [obra/superpowers](https://github.com/obra/superpowers)
- [safishamsi/graphify](https://github.com/safishamsi/graphify)

## CLAUDE.md 參考

- [andrej-karpathy-skills/CLAUDE.md](https://github.com/forrestchang/andrej-karpathy-skills/blob/main/CLAUDE.md)

## 自製 Skills

位於 [`skills/`](./skills/) 目錄下，可直接安裝使用。

```
npx skills add alexlautw9527/dot-agents
```

參數詳見 [vercel-labs/skills](https://github.com/vercel-labs/skills)

### 通用

| Skill | 說明 |
|-------|------|
| [always-ask-user](./skills/always-ask-user/) | 在 Copilot CLI / Gemini CLI 強制結構化 `ask_user` 呼叫 |
| [architecture-analyzer](./skills/architecture-analyzer/) | 掃描多個 repo 產出架構報告，跨 repo dataflow tracing 與 dead code 檢查 |
| [checkpoint-handoff](./skills/checkpoint-handoff/) | 在 context 截斷或 task 切換時，建立 checkpoint 供下一個 session resume |
| [codex-response-style](./skills/codex-response-style/) | 減少 GPT 獨有的煩躁語氣 |
| [component-design](./skills/component-design/) | 跨框架元件設計原則，目標讓多數元件不需 mock 就能測試 |
| [frontend-spec](./skills/frontend-spec/) | 產出前端元件架構 spec，讓工程師或 LLM 以低認知負擔開始實作 |
| [lottie-watermark-remover](./skills/lottie-watermark-remover/) | 移除 Lottie JSON 中的 watermark layer |
| [react-controlled-patterns](./skills/react-controlled-patterns/) | React form 元件的 controlled / uncontrolled / hybrid pattern 指南 |
| [react-developer](./skills/react-developer/) | React 開發架構指南，元件原則與 pattern |
| [solo-leveling](./skills/solo-leveling/) | 識別 AI 時代值得個人學習的知識，五維度評估學習優先序 |

### 專用（meepshop）

| Skill | 說明 |
|-------|------|
| [add-admin-menu-item](./skills/add-admin-menu-item/) | 引導在 meepshop 後台新增 Menu Item，涵蓋 meep-nx、meep-lerna、admin 的 menu 配置與 nginx routing |
| [figma-devtools-qa](./skills/figma-devtools-qa/) | 透過 Figma MCP 與 Chrome DevTools MCP 執行兩階段 design-to-code QA |
| [gql-query-builder](./skills/gql-query-builder/) | 從 `graphql.ts` type 定義組建 `.gql` query/mutation |

## 各 CLI 設定方式

- 所有 CLI 共用 `~/dot-agent/AGENTS.md` 作為指令來源，skill 以 `~/.claude/skills/` 為主目錄（npx skill 可安裝到這裡即可）。
- `superpowers` 這類 plugin 就需要自行分別安裝

```bash
# 建立 symlink

# 指令檔（來源 → 目標）
ln -s ~/dot-agents/AGENTS.md ~/.claude/CLAUDE.md
ln -s ~/dot-agents/AGENTS.md ~/.codex/AGENTS.md
ln -s ~/dot-agents/AGENTS.md ~/.gemini/AGENTS.md
ln -s ~/dot-agents/AGENTS.md ~/.github/copilot-instructions.md

# Skill 目錄（來源 → 目標）
ln -s ~/.claude/skills ~/.codex/skills
ln -s ~/.claude/skills ~/.gemini/skills
```

### Claude Code

- Global 指令：`~/dot-agents/AGENTS.md` → `~/.claude/CLAUDE.md`
- Skill：直接存放於 `~/.claude/skills/`

### Codex

- Global 指令：`~/dot-agents/AGENTS.md` → `~/.codex/AGENTS.md`
- Skill：`~/.claude/skills/` → `~/.codex/skills/`
- [Project AGENTS.md 文件](https://developers.openai.com/codex/guides/agents-md)
- Codex **不認** `CLAUDE.md`，若專案只有 `CLAUDE.md`，需在 config 加上 fallback：

  ```toml
  # ~/.codex/config.toml
  project_doc_fallback_filenames = ["CLAUDE.md"]
  ```

### Gemini CLI

- Global 指令：`~/dot-agents/AGENTS.md` → `~/.gemini/AGENTS.md`
- Skill：`~/.claude/skills/` → `~/.gemini/skills/`

### Copilot CLI

- Global 指令：`~/dot-agents/AGENTS.md` → `~/.github/copilot-instructions.md`
- Skill：自動讀取 `~/.claude/skills/`
