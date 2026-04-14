---
name: figma-devtools-qa
description: >
  透過 Figma MCP 與 Chrome DevTools MCP 執行兩階段 design-to-code QA。
  Phase 1（Meta 驗證）：從 Figma node 取得設計規格，注入 extract_styles.js 提取瀏覽器 computed CSS，
  依 preset（container/text/surface/image）逐屬性比對間距、字體、顏色、圓角、陰影等，輸出 PASS/FAIL 報告。
  Phase 2（視覺驗證）：擷取 Figma 截圖與瀏覽器截圖並排比較，標注肉眼可見差異。
  FAIL 項目直接修正後重新驗證。
  觸發時機：使用者說「對照 Figma 驗證」、「QA 實作結果」、「確認間距是否一致」、
  「這樣有符合設計嗎」、「和 Figma 比較」，或完成 design-to-code 任務後提及 QA。
---

# Figma Devtools QA

兩階段工作流程：**Phase 1 Meta**（數值 diff）→ **Phase 2 Visual**（截圖比對）。

## Chrome DevTools MCP 選擇與 Fallback

本 skill 依賴 Chrome DevTools MCP 進行 script 注入、截圖與 viewport 控制。
有兩個可用的 provider，優先順序如下：

| 優先級 | Provider | Tool prefix | 來源 |
|--------|----------|-------------|------|
| 1 | Plugin 版 | `mcp__plugin_chrome-devtools-mcp_chrome-devtools__` | Claude Code plugin marketplace |
| 2 | Stdio 版 | `mcp__chrome-devtools__` | `npx chrome-devtools-mcp@latest`（本機 stdio MCP） |

**選擇邏輯（Step 0，在 Step 1 之前執行）：**

1. 嘗試呼叫 Plugin 版的 `list_pages`（或任意輕量 tool）。
2. 若成功回傳 → 使用 Plugin 版作為 provider。
3. 若失敗（連線錯誤、timeout、tool not found）→ 嘗試 Stdio 版的同名 tool。
4. 若 Stdio 版也失敗 → 狀態為 `BLOCKED`，回報錯誤並停止。

**確定 provider 後，後續所有 Step 中的 Chrome DevTools tool 呼叫統一使用該 provider 的 prefix。**

tool 對照表（兩個 provider 的 tool 名稱相同，僅 prefix 不同）：

| 用途 | Plugin 版 | Stdio 版 |
|------|-----------|----------|
| 執行 JS | `mcp__plugin_chrome-devtools-mcp_chrome-devtools__evaluate_script` | `mcp__chrome-devtools__evaluate_script` |
| 截圖 | `mcp__plugin_chrome-devtools-mcp_chrome-devtools__take_screenshot` | `mcp__chrome-devtools__take_screenshot` |
| 調整 viewport | `mcp__plugin_chrome-devtools-mcp_chrome-devtools__resize_page` | `mcp__chrome-devtools__resize_page` |
| 導航 | `mcp__plugin_chrome-devtools-mcp_chrome-devtools__navigate_page` | `mcp__chrome-devtools__navigate_page` |
| 列出頁面 | `mcp__plugin_chrome-devtools-mcp_chrome-devtools__list_pages` | `mcp__chrome-devtools__list_pages` |

---

## Iron Law

```
禁止跳過 Step 0（provider 偵測）直接假設某個 provider 可用。
禁止跳過 Step 2（script 注入）直接猜測或手動換算 CSS 值。
禁止跳過 Phase 2（視覺驗證）直接宣告 QA 完成。
所有數值比對必須來自 __extractStyles() 的實際回傳值。
```

<HARD-GATE>
在執行任何 Step 之前，必須先讀取 `references/figma-css-mapping.md`，
取得 Figma 欄位 → CSS 屬性對照表與顏色換算公式。
不得在未讀取此 reference 的情況下進行任何欄位對應或顏色換算。
</HARD-GATE>

## 執行前：建立 TodoWrite 清單

為以下每個 Step 建立一個 TodoWrite task，並依序完成：

1. 讀取 `references/figma-css-mapping.md`
2. Step 0 — 偵測可用的 Chrome DevTools MCP provider（Plugin 版 → Stdio 版 → BLOCKED）
3. Step 1 — 取得 Figma 設計規格，判斷 node 類型與 preset
4. Step 2 — 注入 `extract_styles.js`，確認回傳 `__extractStyles ready`
4. Step 3 — 提取 computed CSS（呼叫 `__extractStyles()`）
5. Step 4 — 逐屬性比對，輸出 Meta 報告表格
6. Step 5 — 擷取 Figma 截圖
7. Step 6 — 擷取瀏覽器截圖（對齊 viewport 寬度）
8. Step 7 — 並排呈現，標注肉眼可見差異
9. 彙整 FAIL 清單，實作修正
10. 重新執行受影響的 Phase 確認結果

**每個 Step 必須完成並確認後，才能進行下一個。**

---

## 主流程

```dot
digraph main_flow {
    rankdir=TB;

    "Start: QA 觸發" [shape=doublecircle];
    "讀取 figma-css-mapping.md" [shape=box];
    "已讀取 reference?" [shape=diamond];
    "HARD-GATE: 停止，先讀 reference" [shape=octagon style=filled fillcolor=salmon];

    "Step 0: 偵測 Chrome DevTools provider" [shape=box];
    "嘗試 Plugin 版 list_pages" [shape=box];
    "Plugin 成功？" [shape=diamond];
    "嘗試 Stdio 版 list_pages" [shape=box];
    "Stdio 成功？" [shape=diamond];
    "provider = Plugin" [shape=box];
    "provider = Stdio" [shape=box];
    "BLOCKED: 兩個 provider 均失敗" [shape=octagon style=filled fillcolor=salmon];

    "Step 1: get_design_context 取得 Figma node" [shape=box];
    "判斷 node 類型" [shape=diamond];
    "有子節點?" [shape=diamond];

    "對容器套 container preset" [shape=box];
    "對文字子節點另套 text preset" [shape=box];
    "單一 preset（text/surface/image）" [shape=box];

    "Step 2: 注入 extract_styles.js" [shape=box];
    "回傳 __extractStyles ready?" [shape=diamond];
    "重新注入（最多 2 次）" [shape=box];
    "BLOCKED: 注入失敗，回報錯誤" [shape=octagon style=filled fillcolor=salmon];

    "Step 3: 呼叫 __extractStyles()" [shape=box];
    "Step 4: 逐屬性比對，輸出 Meta 報告" [shape=box];
    "Phase 1 Review: 有 FAIL?" [shape=diamond];

    "Phase 2: 視覺驗證" [shape=box];
    "Step 5: 擷取 Figma 截圖" [shape=box];
    "Step 6: 擷取瀏覽器截圖" [shape=box];
    "Step 7: 並排呈現 + 標注差異" [shape=box];

    "有 FAIL 或視覺差異?" [shape=diamond];
    "實作修正" [shape=box];
    "重新驗證（迭代計數 +1）" [shape=box];
    "迭代 > 3 次?" [shape=diamond];
    "升級：呈現 gap analysis，請人工確認" [shape=box];

    "彙整最終報告" [shape=box];
    "Done" [shape=doublecircle];

    "Start: QA 觸發" -> "讀取 figma-css-mapping.md";
    "讀取 figma-css-mapping.md" -> "已讀取 reference?";
    "已讀取 reference?" -> "Step 0: 偵測 Chrome DevTools provider" [label="yes"];
    "已讀取 reference?" -> "HARD-GATE: 停止，先讀 reference" [label="no"];
    "HARD-GATE: 停止，先讀 reference" -> "讀取 figma-css-mapping.md" [label="讀完後繼續"];

    "Step 0: 偵測 Chrome DevTools provider" -> "嘗試 Plugin 版 list_pages";
    "嘗試 Plugin 版 list_pages" -> "Plugin 成功？";
    "Plugin 成功？" -> "provider = Plugin" [label="yes"];
    "Plugin 成功？" -> "嘗試 Stdio 版 list_pages" [label="no"];
    "嘗試 Stdio 版 list_pages" -> "Stdio 成功？";
    "Stdio 成功？" -> "provider = Stdio" [label="yes"];
    "Stdio 成功？" -> "BLOCKED: 兩個 provider 均失敗" [label="no"];
    "provider = Plugin" -> "Step 1: get_design_context 取得 Figma node";
    "provider = Stdio" -> "Step 1: get_design_context 取得 Figma node";

    "Step 1: get_design_context 取得 Figma node" -> "判斷 node 類型";
    "判斷 node 類型" -> "有子節點?" [label="container/surface/image"];
    "判斷 node 類型" -> "單一 preset（text/surface/image）" [label="TEXT node"];
    "有子節點?" -> "對容器套 container preset" [label="yes"];
    "對容器套 container preset" -> "對文字子節點另套 text preset";
    "有子節點?" -> "單一 preset（text/surface/image）" [label="no"];

    "對文字子節點另套 text preset" -> "Step 2: 注入 extract_styles.js";
    "單一 preset（text/surface/image）" -> "Step 2: 注入 extract_styles.js";

    "Step 2: 注入 extract_styles.js" -> "回傳 __extractStyles ready?";
    "回傳 __extractStyles ready?" -> "Step 3: 呼叫 __extractStyles()" [label="yes"];
    "回傳 __extractStyles ready?" -> "重新注入（最多 2 次）" [label="no"];
    "重新注入（最多 2 次）" -> "回傳 __extractStyles ready?" [label="retry"];
    "重新注入（最多 2 次）" -> "BLOCKED: 注入失敗，回報錯誤" [label="2 次後仍失敗"];

    "Step 3: 呼叫 __extractStyles()" -> "Step 4: 逐屬性比對，輸出 Meta 報告";
    "Step 4: 逐屬性比對，輸出 Meta 報告" -> "Phase 1 Review: 有 FAIL?";
    "Phase 1 Review: 有 FAIL?" -> "FAIL 數 > 5？" [label="有 FAIL"];
    "FAIL 數 > 5？" -> "先修正，Phase 1 重驗" [label="yes — 截圖是浪費"];
    "FAIL 數 > 5？" -> "Phase 2: 視覺驗證" [label="no（≤5 項）"];
    "先修正，Phase 1 重驗" -> "Step 4: 逐屬性比對，輸出 Meta 報告";
    "Phase 1 Review: 有 FAIL?" -> "Phase 2: 視覺驗證" [label="全部 PASS"];

    "Phase 2: 視覺驗證" -> "Step 5: 擷取 Figma 截圖";
    "Step 5: 擷取 Figma 截圖" -> "Step 6: 擷取瀏覽器截圖";
    "Step 6: 擷取瀏覽器截圖" -> "Step 7: 並排呈現 + 標注差異";
    "Step 7: 並排呈現 + 標注差異" -> "有 FAIL 或視覺差異?";

    "有 FAIL 或視覺差異?" -> "實作修正" [label="yes"];
    "有 FAIL 或視覺差異?" -> "彙整最終報告" [label="no"];
    "實作修正" -> "重新驗證（迭代計數 +1）";
    "重新驗證（迭代計數 +1）" -> "迭代 > 3 次?";
    "迭代 > 3 次?" -> "升級：呈現 gap analysis，請人工確認" [label="yes"];
    "迭代 > 3 次?" -> "有 FAIL 或視覺差異?" [label="no，重新執行對應 Phase"];
    "升級：呈現 gap analysis，請人工確認" -> "彙整最終報告";
    "彙整最終報告" -> "Done";
}
```

---

## Phase 1：Meta 驗證

### Step 1 — 取得 Figma 設計規格

用 `mcp__figma__get_design_context` 傳入對應的 `nodeId`、`fileKey`，
並設定 `excludeScreenshot: true`。

Phase 1 不需要 Figma 截圖——Step 5 會用 `get_screenshot` 另行取得。
在 Step 1 嵌入截圖等同於讓同一張圖進 context 兩次，浪費 ~30k tokens。

**多 state node 規則：**
若使用者提供多個代表不同狀態（collapsed / expanded / hover）的 nodeId，
只呼叫 `get_design_context` 一次，取「顯示元素最完整」的那個 node
（通常是 expanded 或 active 狀態）。
其他 state node 在視覺驗證（Phase 2）時才按需取截圖比對。

從回傳結果判斷 node 類型，並套用對應 preset（判斷規則詳見 mapping reference）：

| Node 特徵 | Preset |
|---|---|
| `type === "TEXT"` | `text` |
| `layoutMode === "HORIZONTAL"/"VERTICAL"` | `container` |
| `fills[0].type === "IMAGE"` | `image` |
| 其餘有 fills 的 frame | `surface` |

有子節點時（例如含文字的卡片），對容器套 `container`，對文字子 node 另套 `text`。

依照 mapping reference 將 Figma 值換算為預期的 CSS 形式，涵蓋：

- 間距：`paddingTop/Right/Bottom/Left`、`itemSpacing`
- 字體：`style.fontSize`、`style.fontWeight`、`style.lineHeightPx`、`style.letterSpacing`
- 顏色：`fills[0].color`、`strokes[0].color`（換算為 `rgb()`）
- 圓角：`cornerRadius` 或各角個別值
- Border：`strokeWeight`、`strokes[0].color`
- 陰影：`effects[]`（DROP_SHADOW → `box-shadow` 字串）
- Opacity：`opacity`
- 尺寸：`absoluteBoundingBox.width/height`

### Step 2 — 注入 style extractor

使用 Step 0 決定的 provider 呼叫 `evaluate_script`：
- Plugin 版：`mcp__plugin_chrome-devtools-mcp_chrome-devtools__evaluate_script`
- Stdio 版：`mcp__chrome-devtools__evaluate_script`

將 `scripts/extract_styles.js` 的完整內容作為 script body 注入。

確認回傳值為 `"__extractStyles ready"`。

若回傳值不符，重新注入，最多嘗試 2 次。2 次後仍失敗則回報 BLOCKED 並停止。

### Step 3 — 提取 computed CSS

再次呼叫 `evaluate_script`，依 Step 1 判斷的 node 類型套用 preset：

```javascript
window.__extractStyles([
  { selector: '.card',        preset: 'container' },
  { selector: '.card__title', preset: 'text' },
  { selector: '.hero-bg',     preset: 'surface' },
  { selector: '.hero-image',  preset: 'image' },
  // 需要自訂時傳 props 覆蓋 preset：
  { selector: '.btn', props: ['border-radius', 'background-color', 'color', 'font-size'] },
])
```

可用 preset：`container`、`text`、`surface`、`image`（定義詳見 `scripts/extract_styles.js`）。

selector 從元件的 DOM 結構取得，優先使用穩定的 class 或 data attribute，
避免使用 `:nth-child`。

### Step 4 — 比對並輸出 Meta 報告

將每個 Figma 預期值與提取的 CSS 值逐一比對。

**報告格式** — 每個元素一張表：

| 屬性 | Figma 預期 | 瀏覽器實際 | 狀態 |
|---|---|---|---|
| `gap` | `24px` | `24px` | PASS |
| `font-size` | `18px` | `16px` | **FAIL** |
| `color` | `rgb(33, 33, 33)` | `rgb(33, 33, 33)` | PASS |

誤差容忍規則參照 `references/figma-css-mapping.md`（間距 ±1px，字體必須完全一致）。

表格後列出所有 FAIL 項目，作為可執行的修正清單：

- 屬性名稱、預期值、實際值，以及需要修改的 CSS 規則。

---

## Phase 2：視覺驗證

**Phase 2 執行條件：**
- Phase 1 全部 PASS，或
- Phase 1 FAIL ≤ 5 項（少量差異才值得截圖確認視覺）

若 Phase 1 FAIL > 5，先實作修正、重跑 Phase 1，再進入 Phase 2。
大量 FAIL 時截圖只是在記錄一個已知壞掉的狀態，對修正沒有幫助。

### Step 5 — 擷取 Figma 截圖

用相同的 `nodeId` 與 `fileKey` 呼叫 `mcp__figma__get_screenshot`。

### Step 6 — 擷取瀏覽器截圖

在 Chrome DevTools 導航至頁面 URL，使用 Step 0 決定的 provider 呼叫 `take_screenshot`：
- Plugin 版：`mcp__plugin_chrome-devtools-mcp_chrome-devtools__take_screenshot`
- Stdio 版：`mcp__chrome-devtools__take_screenshot`

截圖前將 viewport 寬度對齊 Figma frame 寬度：

- Plugin 版：`mcp__plugin_chrome-devtools-mcp_chrome-devtools__resize_page`
- Stdio 版：`mcp__chrome-devtools__resize_page`

### Step 7 — 並排呈現

在回覆中並排顯示兩張截圖：

- 分別標示 **Figma** 和 **Browser**。
- 標注肉眼可見的差異（位置、尺寸、顏色偏差、缺少的元素）。

---

## Review Loop 與修正流程

```dot
digraph review_loop {
    rankdir=TB;

    "Phase 完成" [shape=doublecircle];
    "收集所有 FAIL 項目" [shape=box];
    "有 FAIL?" [shape=diamond];
    "實作修正（不需確認，除非有歧義）" [shape=box];
    "重新執行受影響的 Phase" [shape=box];
    "迭代計數 <= 3?" [shape=diamond];
    "升級：列出無法修正的項目，請使用者確認" [shape=box];
    "全部 PASS" [shape=box];
    "彙整最終報告" [shape=doublecircle];

    "Phase 完成" -> "收集所有 FAIL 項目";
    "收集所有 FAIL 項目" -> "有 FAIL?";
    "有 FAIL?" -> "實作修正（不需確認，除非有歧義）" [label="yes"];
    "有 FAIL?" -> "全部 PASS" [label="no"];
    "實作修正（不需確認，除非有歧義）" -> "重新執行受影響的 Phase";
    "重新執行受影響的 Phase" -> "迭代計數 <= 3?";
    "迭代計數 <= 3?" -> "收集所有 FAIL 項目" [label="yes，繼續 loop"];
    "迭代計數 <= 3?" -> "升級：列出無法修正的項目，請使用者確認" [label="no（> 3 次）"];
    "升級：列出無法修正的項目，請使用者確認" -> "彙整最終報告";
    "全部 PASS" -> "彙整最終報告";
}
```

**修正規則：**
- FAIL 項目直接實作修正，無需確認。
- 唯有當修正方向有歧義時（例如 Figma 與現有 design token 衝突），才需確認。
- 每次修正後，只重新執行有 FAIL 的那個 Phase（不重跑整個流程）。
- 超過 3 次迭代仍有殘留 FAIL，升級給使用者，列出具體 gap。

---

## 最終報告格式

彙整發現，以結構化格式輸出：

```
## QA 結果報告

### 整體狀態：[PASS | PARTIAL | FAIL]

### Meta 問題（Phase 1）
| 元素 | 屬性 | 預期 | 實際 | 修正狀態 |
|---|---|---|---|---|
| .card | gap | 24px | 16px | FIXED |

### 視覺問題（Phase 2）
- [描述截圖中可見的差異，例如：card 右側有 8px 多餘空白]

### 未解決項目（若有）
- [需人工確認的 gap，說明原因]
```

**狀態碼定義：**

| 狀態 | 定義 | 處理方式 |
|---|---|---|
| `PASS` | 所有 Meta 與 Visual 項目均通過 | 完成，輸出報告 |
| `PARTIAL` | 有項目 FAIL 但已全數修正 | 確認修正後標記 PASS |
| `FAIL` | 有項目 FAIL 且未完全修正（超過迭代上限） | 升級給使用者，列出殘留 gap |
| `BLOCKED` | script 注入失敗或 MCP 工具無回應 | 立即回報錯誤，不繼續執行 |

---

## Rationalization Table

| 藉口 | 現實 |
|---|---|
| "我可以直接從 Figma 值猜出 CSS，不需要 extract_styles" | 不行。computed CSS 受繼承、reset、framework 影響，猜測永遠不準確。必須注入 script 取得實際值。 |
| "Phase 2 視覺驗證跟 Phase 1 結果差不多，可以跳過" | 不行。數值 PASS 不代表視覺正確；z-index、overflow、陰影方向等問題只能從截圖發現。 |
| "只有一個屬性 FAIL，不需要重新驗證整個 Phase" | 修正後必須重新執行受影響的 Phase，不只是目視確認。漏掉的 side effect 是常見來源。 |
| "使用者好像很趕，我先輸出結論，細節之後補" | 不行。未完成 Step 2 注入的 QA 結果無效，輸出錯誤報告比不輸出更糟。 |
| "這個元素很簡單，preset 隨便選" | 不行。preset 決定提取哪些屬性；選錯 preset 會遺漏關鍵屬性（例如把 container 當 surface，漏掉所有 padding）。 |
| "mapping reference 我已經知道內容了，不需要讀" | 必須讀。顏色換算公式、誤差容忍規則、letterSpacing 的 em 換算細節，不讀就會出錯。 |

## Red Flags — STOP

以下任何想法出現，立即停止並回到流程起點：

- "我直接算一下 CSS 值就好"
- "視覺看起來差不多，Phase 2 可以省略"
- "這個 selector 不穩定沒關係，先用 nth-child"
- "注入失敗一次，再試一次應該行了"（沒有行，要計數）
- "修正完了，肯定 PASS，不用重跑"
- "只差 1px，應該算 PASS 吧"（查 tolerance 規則，不要猜）

---

## 注意事項

- 若 Figma node 有子節點（例如含文字的卡片），需分別對容器（間距）與文字子節點（字體/顏色）執行 meta 驗證。
- RWD 驗證時，在 mobile breakpoint（375px）重複 Step 6，並與 Figma mobile frame 比對（若存在）。
- `itemSpacing` 對應 CSS `gap`（父層為 flexbox/grid auto layout 時）。若為 absolute 定位，間距需從位置差計算。

---

## Integration

**Called by：** design-to-code 任務完成後；使用者明確要求 QA；`react-developer` skill 完成元件開發後。

**Pairs with：** `chrome-devtools-mcp:chrome-devtools`（Plugin 版或 Stdio 版，用於 evaluate_script 與截圖工具）

**Leads to：** 若 QA 結果有大量 FAIL，可考慮重新觸發實作 skill 修正後再 QA。

**REQUIRED context：** 執行前需取得 Figma `nodeId` 與 `fileKey`，以及瀏覽器中對應的頁面 URL。
