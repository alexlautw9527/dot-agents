---
name: frontend-spec
description: Use when designing frontend component architecture or writing a tech spec for any framework (React, Vue, Svelte, Angular). Triggers on "tech spec", "frontend spec", "component architecture", "元件架構", "實作規劃", "寫 spec", "架構設計", "規劃前端". Framework-agnostic output, translatable to target framework. NOT for backend API design or visual/UX design.
---

# Frontend Spec

產出前端元件架構規格，讓任何框架的 Junior~Mid 工程師或 LLM 以低認知負擔開始實作。

```
NO SPEC WITHOUT CONFIRMED DRAFT. NO DRAFT WITHOUT REQUIREMENTS.
Violating the letter of this rule is violating the spirit of this rule.
```

<HARD-GATE>
在產出任何 spec 內容之前，必須先完成 Draft 並取得使用者明確確認。
「使用者說繼續」不等於確認 — 必須是對 draft 內容的明確同意（"好"、"OK"、"繼續"、或無重大修改請求）。
即使使用者催促「先寫一版看看」，仍須先完成 draft 確認。
</HARD-GATE>

<HARD-GATE>
在產出任何 draft 或 spec 之前，必須完成以下前置作業：
1. 取得功能需求描述（PRD、口頭描述、Figma 截圖均可）
2. 確認目標框架（若不確定，繼續使用 generic 術語）

缺少功能需求（使用者沒有任何材料）時，**立即調用 `superpowers:brainstorming`** 協助釐清，不要先向使用者索取再等待。需求存在但不清楚時，同樣先調用 `superpowers:brainstorming`。
</HARD-GATE>

## Adapter Config

Spec 統一用 generic 術語撰寫，需要時再轉譯為框架語言。

```yaml
adapter: generic
terminology:
  side_effect_unit: "Side-effect Unit" # React → Hook, Vue → Composable, Angular → Service
  local_state: "Local UI State" # React → useState, Vue → ref(), Angular → field
  shared_context: "Shared Context" # React → Context, Vue → provide/inject, Angular → DI
  data_access: "Data Access Layer" # React → react-query/axios, Vue → TanStack Query/axios
```

未指定框架時，預設 generic 產出 draft 與 spec。Spec 確認後（`SPEC_CONFIRMED`），詢問：「需要將 spec 轉譯為特定框架的術語嗎？（React / Vue / Angular / 其他，或維持通用術語）」——視回答輸出 framework spec，否則直接進入 Handoff。

## Workflow

```dot
digraph workflow {
    "Start" [shape=doublecircle];
    "Has any materials?" [shape=diamond];
    "Requirements clear?" [shape=diamond];
    "Invoke superpowers:brainstorming" [shape=box];
    "Produce draft (generic)" [shape=box];
    "Cross-check requirements" [shape=box];
    "Present draft to user" [shape=box];
    "User confirms draft?" [shape=diamond];
    "Draft revision count > 3?" [shape=diamond];
    "Ask user to clarify draft" [shape=box];
    "Revise draft" [shape=box];
    "Produce spec (generic)" [shape=box];
    "Present spec to user" [shape=box];
    "User confirms spec?" [shape=diamond];
    "Spec revision count > 3?" [shape=diamond];
    "Ask user to clarify spec" [shape=box];
    "Revise spec" [shape=box];
    "Ask about framework translation?" [shape=diamond];
    "Produce framework spec" [shape=box];
    "Handoff" [shape=doublecircle];

    "Start" -> "Has any materials?";
    "Has any materials?" -> "Requirements clear?" [label="yes"];
    "Has any materials?" -> "Invoke superpowers:brainstorming" [label="no description / PRD / Figma / any content"];
    "Requirements clear?" -> "Produce draft (generic)" [label="yes"];
    "Requirements clear?" -> "Invoke superpowers:brainstorming" [label="no, clarify first"];
    "Invoke superpowers:brainstorming" -> "Produce draft (generic)" [label="requirements clarified"];
    "Produce draft (generic)" -> "Cross-check requirements";
    "Cross-check requirements" -> "Present draft to user";
    "Present draft to user" -> "User confirms draft?";
    "User confirms draft?" -> "Produce spec (generic)" [label="yes → DRAFT_CONFIRMED"];
    "User confirms draft?" -> "Draft revision count > 3?" [label="no"];
    "Draft revision count > 3?" -> "Ask user to clarify draft" [label="yes, cap reached"];
    "Draft revision count > 3?" -> "Revise draft" [label="no"];
    "Revise draft" -> "Present draft to user" [label="fix and re-present"];
    "Ask user to clarify draft" -> "Produce draft (generic)" [label="direction reset"];
    "Produce spec (generic)" -> "Present spec to user";
    "Present spec to user" -> "User confirms spec?";
    "User confirms spec?" -> "Ask about framework translation?" [label="yes → SPEC_CONFIRMED"];
    "User confirms spec?" -> "Spec revision count > 3?" [label="no"];
    "Spec revision count > 3?" -> "Ask user to clarify spec" [label="yes, cap reached"];
    "Spec revision count > 3?" -> "Revise spec" [label="no"];
    "Revise spec" -> "Present spec to user" [label="fix and re-present"];
    "Ask user to clarify spec" -> "Produce spec (generic)" [label="direction reset"];
    "Ask about framework translation?" -> "Produce framework spec" [label="yes, user specifies framework"];
    "Ask about framework translation?" -> "Handoff" [label="no / generic is fine"];
    "Produce framework spec" -> "Handoff";
}
```

## Status Codes

每個阶段完成時，以對應 status code 回報：

| Code              | 意義                         | Next Action                                  |
| ----------------- | ---------------------------- | -------------------------------------------- |
| `NEEDS_INPUT`     | 缺少需求或框架資訊           | 向使用者索取，等待回應                       |
| `DRAFT_READY`     | Draft 已產出，等待使用者確認 | 呈現 draft，等待明確回應                     |
| `DRAFT_CONFIRMED` | Draft 已確認                 | 進入 spec 階段                               |
| `SPEC_READY`      | Spec 已產出，等待使用者確認  | 呈現 spec，等待明確回應                      |
| `SPEC_CONFIRMED`  | Spec 已確認                  | 詢問框架轉譯需求，使用者回應後再進入 Handoff |
| `BLOCKED`         | 卡住，需要使用者決定         | 說明卡點，提出具體問題                       |

## Checklist

為每個項目建立 TodoWrite task，依序完成：

1. **確認材料** — 使用者完全沒有材料時，**立即調用 `superpowers:brainstorming`**；有材料但需求不清楚時，同樣先調用 brainstorming → 回報 `NEEDS_INPUT` 或繼續
2. **產出 generic draft** — 資料流圖、元件樹、State 四種分類、各元件職責表（功能關鍵點留空）；始終使用 generic 術語
3. **交互確認功能關鍵點** — 使用 decision-questions（若可用）逐元件確認
4. **需求交叉比對** — 補充遺漏、標註技術風險、提出待確認問題
5. **呈現 draft，等待確認** → 回報 `DRAFT_READY`；收到明確確認後回報 `DRAFT_CONFIRMED`；產出 `docs/[feature]-draft.md`
6. **產出 generic spec** — Component API、Pseudo code、Side-effect Unit、transform、UI 元件、模組結構；始終使用 generic 術語
7. **呈現 spec，等待確認** → 回報 `SPEC_READY`；收到明確確認後回報 `SPEC_CONFIRMED`；產出 `docs/[feature]-spec.md`
8. **詢問框架轉譯** — 詢問是否需要轉譯為特定框架術語；若是，產出 framework spec；若否，直接進入 Handoff
9. **Implementation Handoff** — 使用者選擇下游路徑

## Red Flags — STOP and Return to Process

遇到以下想法，代表你正在 rationalize。停止，回到流程：

- 「使用者口頭說繼續，我可以開始寫 spec 了」— 沒有明確確認 draft，就是沒有
- 「draft 和 spec 差不多，直接一起寫比較快」— 省略 draft 讓錯誤方向跑完整個 spec
- 「功能關鍵點我可以自己推測，不需要問使用者」— 功能關鍵點是業務知識，不是架構推論
- 「需求描述夠清楚了，不需要 brainstorming」— 只要 Requirements clear? 有疑問就必須觸發
- 「使用者說的框架我熟，直接用 React 術語比較方便」— 未指定框架前，始終使用 generic adapter
- 「改了三次了，再改一次應該沒問題」— 超過 3 次修改必須觸發 clarify 步驟
- 「這個 spec 很簡單，不需要完整的 draft」— 複雜性在實作中才浮現，draft 不能省
- 「資料流用文字描述比較快」— 資料流圖必須是 Mermaid `flowchart TB`，不接受純文字或 ASCII art

## 常見跳步與對策 (Rationalization Table)

| Rationalization (Claude 的想法)               | 正確做法                                                                                   |
| --------------------------------------------- | ------------------------------------------------------------------------------------------ |
| 「使用者只給了口頭描述，先寫一版 draft 再說」 | 口頭描述就夠了，但必須先有它。零輸入不能開始。需求不清楚先調用 brainstorming。             |
| 「功能關鍵點我可以自己推測」                  | 功能關鍵點是使用者的領域知識，AI 負責架構鷹架，使用者填業務細節。                          |
| 「draft 和 spec 差不多，直接寫 spec 省時間」  | draft 的價值是用最小成本對齊方向。方向錯了，spec 全部重來。                                |
| 「PRD 交叉比對沒什麼好比的」                  | 交叉比對能抓出遺漏功能點和邊界情況，是 AI 的最大價值之一。                                 |
| 「這個框架我熟，直接用 React 術語」           | 使用者沒指定框架時，堅持 generic 術語。讓 adapter 決定翻譯。                               |
| 「Presentational 元件不能有 state」           | Presentational 可以有 Local UI State（展開/收合等）。分類依據是外部依賴，不是 state 有無。 |
| 「使用者說 OK 了，可以跳過 spec 直接實作」    | SPEC_CONFIRMED 之前不能進 Handoff。使用者說 OK 可能是對 draft，不是對 spec。               |
| 「使用者沒給材料，我先問他要什麼再說」        | 零材料時直接調用 brainstorming，不要等待使用者主動提供。                                   |
| 「使用者沒指定框架，spec 確認後直接 Handoff」 | SPEC_CONFIRMED 後必須詢問是否需要 framework spec，使用者明確說不需要才進 Handoff。         |

## Review Loop

### Draft 確認標準

Draft 通過，**全部符合**時才算：

- 使用者明確回應（"好"、"OK"、"繼續"、"可以"，或等效語意）
- 無重大架構修改請求（改變 Container/Presentational 分界、重新規劃 State 分類）
- 元件職責表的功能關鍵點已填寫或使用者明確表示不需要

未通過 → 回到 `Revise draft`，計 +1 次修改。超過 3 次修改（3 failed attempts）→ 觸發 clarify，使用 decision-questions 找出根本分歧。

### Spec 確認標準

Spec 通過，**全部符合**時才算：

- 使用者明確回應（同上）
- 所有 Component API 已確認（props/emits 介面）
- 邊界情況（loading / empty / error）已涵蓋
- 無重大規格修改請求

未通過 → 回到 `Revise spec`，計 +1 次修改。超過 3 次 → 觸發 clarify，回報 `BLOCKED` 並列出具體分歧點。

## Core Design Principle：可測試性驅動

每個設計決策的最終檢驗：**這個元件能不能只靠傳入資料就測試，不需要 mock 外部依賴？**

Mock 數量是設計品質的反向指標。每多一個 mock，代表元件多承擔了一個不屬於它的職責。

## Universal Abstractions

### Data Flow 四層

```
Data Source Layer    →  REST / GraphQL / WebSocket / Local Storage / DB
Data Access Layer    →  fetch、cache、error handling、transform
State Layer          →  誰持有、誰訂閱、誰改變
Presentation Layer   →  render UI、emit events
```

### State 四種分類

| 類型           | 說明                                            |
| -------------- | ----------------------------------------------- |
| URL State      | 路由參數、query string，可分享、可書籤          |
| Server State   | 來自遠端、需要同步的資料，可能有 cache 層       |
| Global State   | 跨元件持久化的 client 狀態（store / singleton） |
| Local UI State | 元件內部的互動狀態，不影響外部                  |

具體工具屬於 Adapter Config，core 層不指定。

### Component Roles

| 角色               | 職責                                               | 可持有的 State        | 外部依賴 |
| ------------------ | -------------------------------------------------- | --------------------- | -------- |
| **Container**      | 組合子元件、呼叫 Side-effect Unit、管理 State 分發 | URL / Server / Global | 是       |
| **Presentational** | render UI、emit events、管理 UI 互動               | 僅 Local UI State     | 否       |

Presentational 邊界：不依賴 Data Access Layer 或 Global State，但可自持 UI state（展開/收合、hover、focus 等）。

### Side-effect Unit

負責非 UI 邏輯的單元，形式不拘——可以是抽出的可複用單元（Hook / Composable / Service），也可以是 Container 內的 inline snippet。不直接 render UI，供 Container 消費。常見職責包含但不限於：Data Access、transform、局部 state、i18n、動畫／渲染計算。框架特定名稱見 Adapter Config。

### Shared Context

當資料需要跨越多層但 prop drilling 超過 3 層且中間層完全不使用時使用。優先考慮 composition 重組。框架特定機制見 Adapter Config。

## Component API 模式

| 模式             | 狀態持有者            | 適用情境                             |
| ---------------- | --------------------- | ------------------------------------ |
| **Controlled**   | 父層 props + callback | 狀態需外部同步、驗證、共享           |
| **Uncontrolled** | 元件內部              | 狀態只影響自身 UI                    |
| **Hybrid**       | 內部預設，父層可接管  | 同一元件需 standalone 與受控兩種用法 |

Hybrid 判斷訊號：同一元件有複數消費者，且對狀態控制的需求不同——有人不傳 value、讓元件自管狀態；有人需要傳入 value／onChange 由外部控制。實作複雜度不低，確認有此需求再套用。

**Hybrid API 命名慣例**（參考 Radix UI / React DOM）：

- `value` + `onValueChange` → controlled
- `defaultValue` → uncontrolled 初始值
- 兩者皆無 → 完全 uncontrolled

## Draft Definition（架構確認階段）

**目標**：最小成本對齊架構方向，使用者確認後才進 spec。

**Artifacts：**

| artifact            | 說明                                                                                   |
| ------------------- | -------------------------------------------------------------------------------------- |
| 資料流圖            | **嚴格使用 Mermaid**：`flowchart TB`，Data Source → Data Access → State → Presentation |
| 元件樹狀結構        | 標註 Container / Presentational 類型                                                   |
| State 四種分類規劃  | URL / Server / Global / Local UI 各自有什麼                                            |
| Shared Context 設計 | 若需要跨層共享，在此規劃；否則標註「不需要」                                           |
| 元件職責表          | 每個元件的類型、職責、功能關鍵點（使用者填寫）                                         |

**Confirmation：** 使用 decision-questions（若可用）與使用者逐元件確認功能關鍵點

**Cross-check：** 對照需求補充遺漏、標註技術風險、提出待確認問題

**Draft 通過標準：** 見 Review Loop → Draft 確認標準

**模板：** `references/tech-spec-draft-template.md`

## Spec Definition（詳細階段）

**目標**：在 draft 基礎上補充實作所需的完整規格。

**Artifacts（在 draft 基礎上新增）：**

| artifact              | 說明                                                                              |
| --------------------- | --------------------------------------------------------------------------------- |
| Component API         | 每個元件的 props 表格（欄位：Prop / 型別 / Required / 說明）；標註受控/非受控模式 |
| Pseudo code           | 關鍵邏輯的 what 描述（做什麼，不是怎麼做）                                        |
| Side-effect Unit 規劃 | 封裝表 + Transform 函式表                                                         |
| 資料轉換純函式        | API response → Component props 的 transform 設計                                  |
| 依賴 UI 元件          | 使用的 UI library 元件及選用原因                                                  |
| 模組結構              | 元件、邏輯、型別的分組方式（不指定具體目錄）                                      |
| 邊界情況處理          | loading / empty / error 各場景                                                    |

**模板：** `references/tech-spec-template.md`

## Design Patterns

### Pattern 1：Presentational 與 Side-effect 分離

預設不分離。整合痛點出現時才分離：

- 元件為了取得資料而綁死特定來源，無法複用
- 測試需要 mock 才能跑（最明確的訊號）

### Pattern 2：Component API — Domain Data 與 UI Config 分離

3 個以上來自同一 domain entity 的欄位 → 收斂為 aggregate object。

```
❌  { title, description, author, publishedAt, className, onClick }
✅  { article: { title, description, author, publishedAt }, className, onClick }
```

判斷標準：欄位來自同一 entity 且生命週期一致（同時出現、同時為空）→ 收斂。

### Pattern 3：命名語意層次

完整規範見 `references/naming-conventions.md`。核心原則：

| 位置                 | 前綴/後綴            | 語意                                 |
| -------------------- | -------------------- | ------------------------------------ |
| 元件 event props     | `on`                 | 「當這件事發生時」，優先用使用者意圖 |
| 元件 boolean props   | `is/has/should/show` | 純形容詞不加 `is`                    |
| 元件 render props    | 名詞 + `Render`      | `descriptionRender`                  |
| 內部 event handler   | `handle`             | 「我怎麼處理這件事」，不可用 `on`    |
| Higher-order handler | `make...Handler`     | `makeClickHandler`                   |

### Pattern 4：資料轉換抽離為純函式

Transform 邏輯從元件抽離成獨立純函式，可獨立測試 input/output，不需要 render 整個元件。

**放置位置：** 預設與使用它的 Side-effect Unit 放在同一個檔案並 export。只有被多個 Unit 共用時才抽到獨立檔案。

```
// ✅ good：純函式，零依賴，可獨立測試
transformArticle(apiResponse) → Article
```

### Pattern 5：顯式依賴優先

偏好 prop drilling 而非 Shared Context。drilling 超過 3 層且中間層不使用，才考慮 Shared Context。優先嘗試 composition 重組。

## 設計自檢

1. 每個元件的測試需要幾個 mock？目標是零
2. 測試開頭是在組裝 props，還是在 mock API / 包 Provider？應該是前者
3. 把元件搬到另一個專案，需要帶走哪些依賴？越少越好
4. 新成員看 Component API，能否在 30 秒內分辨業務資料與 UI 控制？應該能

## Handoff

| 選項                 | 適用情境                 | 下游 skill                                                              |
| -------------------- | ------------------------ | ----------------------------------------------------------------------- |
| Superpowers Pipeline | Claude subagent 執行實作 | `superpowers:writing-plans` → `superpowers:subagent-driven-development` |
| 拆單估點             | 人類工程師執行實作       | `task-breakdown` → `work-breakdown`                                     |
| 直接實作             | 範圍小、不需拆分         | —                                                                       |

## Integration

**Called by:** (none — this is a top-level entry skill)
**Pairs with:** `superpowers:brainstorming` (when requirements unclear), `decision-questions` (during draft confirmation)
**Leads to:** `superpowers:writing-plans` → `superpowers:subagent-driven-development` (Claude exec path), or `task-breakdown` → `work-breakdown` (human exec path)

**REQUIRED:** `superpowers:brainstorming` — MUST be invoked before draft production when requirements are unclear or ambiguous. Do not skip this even if requirements seem "close enough."

**Do NOT invoke:**

- `superpowers:writing-plans` before `SPEC_CONFIRMED` — plans built on unconfirmed specs require full rework

**Handoff condition:** When `SPEC_CONFIRMED` is reported → present Handoff options and let user select downstream path.
