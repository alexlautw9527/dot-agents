# {系統名稱} 架構報告

> 盤點日期：{YYYY-MM-DD}
> 掃描方式：AI 靜態程式碼分析（未查 production DB、未做 runtime 驗證）

---

## What This Report Covers

{一句話回答「為什麼有這份報告」。不是系統介紹，是回答一個具體問題。}

---

## Repo Reference

| 代號 | 路徑 | 說明 |
|---|---|---|
| `@{alias}` | `{完整路徑}` | {一句話角色} |

{如果有 monorepo，附 workspace 表：}

`@{alias}` 裡相關的 workspace：

## Workspace / Route Status

| Unit | Layer | Reachability | Evidence | Notes |
|---|---|---|---|---|
| `{path}` | `{choose one: workspace | route | package}` | `{choose one: reachable | unused | needs review}` | `{短路徑}` [[source-of-truth:N]](#sot-N) | {只寫 reachability 判定需要的補充} |

## Incomplete Controls in This Workspace

| Unit | Layer | Completeness | Evidence | Notes |
|---|---|---|---|---|
| `{control or action}` | `{choose one: control | action | handler | mutation flow}` | `{choose one: complete | incomplete | missing}` | `{短路徑}` [[source-of-truth:N]](#sot-N) | {只寫 completeness 判定需要的補充} |

> 若該 workspace 沒有 incomplete / missing controls，也必須保留本節並寫 `None found`。

---

## Glossary

{同一個概念在不同 repo 的不同名字。說明命名混亂是歷史原因不是設計選擇。}

| 術語 | 定義 | 出處 |
|---|---|---|
| **{term}** | {哪個 repo 怎麼叫它} | `{短路徑}` [[source-of-truth:N]](#sot-N) |

---

## Data Flow

{跟著使用者操作走，不是按 repo 分章節。「使用者做了 X → 後端做了 Y → DB 存了 Z → 前台渲染了 W」。}

```mermaid
sequenceDiagram
    participant User as 使用者
    participant Admin as @{admin-alias}
    participant API as @{api-alias}
    participant DB as Database
    participant Store as @{frontend-alias}

    User->>Admin: {操作}
    Admin->>API: {mutation/query}
    API->>DB: {SQL}
    Store->>API: {query}
    API-->>Store: {response}
```

{每步附 `[source-of-truth:N]`。如果某個 editor / manager / route 只有 reachability 證據，請只寫 reachability；completeness 留在下方成對的 control 段落，不要混成同一句。}

---

## Component Inventory

{source of truth = production 實際在用的 mapping / dictionary 檔案。}

來源：`{短路徑}` [[source-of-truth:N]](#sot-N)。

| type | renderer path | Layer | Reachability | Completeness | Notes |
|---|---|---|---|---|---|
| `{type}` | `{短路徑}` | `{choose one: workspace | route | control | action}` | `{若 Layer 屬 Layer A，擇一填：reachable | unused | needs review；否則填 N/A}` | `{若 Layer 屬 Layer B，擇一填：complete | incomplete | missing；否則填 N/A}` | {一列只判一層；不要在同一列同時填兩個 status 欄位} |

---

{以下為彈性章節，依系統特性決定是否需要：}

## Cross-Repo Coupling

{iframe / proxy / shared DB / API gateway。A repo 的 code 怎麼觸發 B repo 的 code。附 routing config source。}

## Component Data Flow

{選配。當元件的 rendering pipeline 跨多個檔案或有非直覺的 data transform 時加入。圖表一律用 mermaid，超過 50 節點可改用 PlantUML。}

```mermaid
flowchart TD
    Entry["{entry point}"] --> Hook["{data hook}"]
    Hook --> Transform["{data transform}"]
    Transform --> Container["{container component}"]
    Container --> Renderer["{renderer component}"]
    Renderer --> Lookup["{component dictionary lookup}"]
    Lookup --> Component["{actual component}"]
```

{每個節點附 `[source-of-truth:N]`。}

---

## Status Summary

### Unused

{零 external import、零 route、零 consumer。附 grep evidence。}

| 位置 | grep evidence |
|---|---|
| `@{repo}/{path}` | {grep 結果摘要} |

### Incomplete

{code 可見或可達，但關鍵 action 未完整接通，或 control / handler 缺席。}

{若是 workspace reachable 但內部 control incomplete / missing，要把 control 寫在這裡，不要把兩層判定合成一句。}

| # | 位置 | Layer | 原因 | 何時可清 |
|---|---|---|---|---|
| 1 | `@{repo}/{path}` | `{choose one: control | action | handler | mutation flow}` | {為什麼 incomplete / missing} | {補齊或移除條件} |

### Needs review

{無法從程式碼判定。}

| # | 問題 | 為什麼無法確認 |
|---|---|---|
| 1 | {問題} | {原因} |

---

## Sources of Truth Index

### Verified

<a id="sot-1"></a>
**[source-of-truth:1]** `@{repo}/{完整路徑}:{line}` — {一句話說明}

### Unverified

<a id="unverified-1"></a>
**[unverified:1]** {說明需要驗證什麼、為什麼無法從程式碼判定}
