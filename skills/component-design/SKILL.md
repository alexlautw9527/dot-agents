---
name: component-design
description: Use when designing component APIs, splitting component responsibilities, or deciding prop structures. Applies to any component-based framework (React, Vue, Svelte, Web Components). Triggers on component architecture decisions, prop interface design, or when components become hard to test without mocking.
---

# Component Design

跨框架的元件設計原則。這些 pattern 的共同目標：**讓多數元件不需要 mock 就能測試。**

## 核心立場：可測試性驅動設計

元件設計的每一個決策，最終都要回答一個問題：**這個元件能不能只靠傳入資料就測試，不需要 mock 任何外部依賴？**

如果需要 mock API client、mock store、mock router 才能跑測試，那不是測試難寫的問題，是元件的職責邊界畫錯了。

Mock 的數量是設計品質的反向指標。每多一個 mock，就代表元件多承擔了一個不屬於它的職責。

## Pattern 1：Presentational 與 Side-Effect 分離

### 原則

元件預設是 **Pure Presentational**——接收資料、回傳 UI，不知道資料從哪來。

只在整合需求出現時，才分離出 Side-Effect 層處理資料取得與事件派發。

### 為什麼是可測試性問題

```
# Presentational 元件的測試
render(ArticleCardUI, { title: "Hello", author: "Alex" })
→ 零 mock，純資料輸入，驗證輸出

# 混合職責元件的測試
mock(apiClient)          ← mock 1
mock(store)              ← mock 2
mock(router)             ← mock 3
render(ArticleCard)
→ 三個 mock，任何一個 API 變動都會讓測試壞掉
```

### 分離時機

元件預設只處理呈現邏輯，container 組合子元件並傳遞資料是正常職責。

需要分離的訊號：

- **元件為了取得資料而綁死特定來源**：同一個元件在不同頁面需要從 API / store / preview 草稿取得資料，卻因為內部寫死了 API call 而無法複用
- **測試需要 mock 才能跑**：最明確的訊號——mock 的數量 = 不屬於呈現邏輯的職責數量

### 各框架落地

| 框架           | Presentational          | Side-Effect 層                                |
| -------------- | ----------------------- | --------------------------------------------- |
| React          | `ComponentUI` (pure FC) | `Component` (hooks/context)                   |
| Vue            | `<template>` + props    | `composable` / `<script setup>` 中的 API 呼叫 |
| Svelte         | `+page.svelte`          | `+page.ts` (load function)                    |
| Web Components | Shadow DOM rendering    | Host element / controller                     |

## Pattern 2：Props API 設計——Domain Data 與 UI Config 分離

### 原則

將產品資料收斂為一個具名 aggregate，與元件的行為控制 props 分開。

### 為什麼是可測試性問題

```typescript
// 資料混在 config 裡——測試時要翻文件才知道哪些是必填的業務欄位
{ title, description, author, publishedAt, className, onClick, showHeader }

// 分離後——測試只需構造一個 article 物件
{ article: { title, description, author, publishedAt }, className, onClick, showHeader }
```

分離後，測試的 arrange 階段變成「構造一個 domain object」，而非「猜測哪些散落的 props 是業務資料」。Domain object 可以抽成 test fixture 跨測試共用。

### 判斷標準

- 3 個以上來自同一 domain entity 的欄位 → 收斂為 aggregate
- 欄位的生命週期一致（同時出現、同時為空）→ 收斂
- 元件的 config props（`show*`、`on*`、`className`）→ 留在外層

## Pattern 3：命名的語意層次

### Event 介面 vs Handler 實作

| 位置                     | 前綴     | 語意                 | 範例                         |
| ------------------------ | -------- | -------------------- | ---------------------------- |
| 元件介面（props / emit） | `on`     | 「當這件事發生時」   | `onClick`, `onLogin`         |
| 內部實作綁定             | `handle` | 「我怎麼處理這件事」 | `handleClick`, `handleLogin` |

這個區分讓測試意圖清晰：測試中呼叫 `onLogin` 是在模擬使用者行為，不需要關心內部的 `handleLogin` 做了什麼。

### Boolean props

使用疑問句型：`is*`、`has*`、`should*`、`show*`

讓條件判斷讀起來像自然語言，測試的 assertion 也更易讀：

```
expect(component).toBeVisible()    // when showHeader = true
expect(component).toHaveClass(...) // when isActive = true
```

### Event 命名優先使用者意圖

```
on + 使用者意圖（推薦）：onLogin, onCheckout, onDelete
on + 子元件 + 事件：onBookmarkButtonClick
on + 事件名：onClick, onChange
```

從意圖命名讓測試描述自然對應業務場景，而非 DOM 事件細節。

## Pattern 4：資料轉換抽離為純函式

### 原則

API 回傳的資料形狀與元件 props 需要的形狀幾乎不會一致。這層轉換邏輯應從元件中抽離，成為獨立的純函式。

### 為什麼是可測試性問題

轉換邏輯藏在元件內部時，要驗證 API response 是否正確映射到元件 props，必須 render 整個元件。抽成純函式後，直接用 unit test 驗證輸入輸出，不需要 render、不需要 mock。

```typescript
// transform：純函式，零依賴
const transformArticle = (raw: ApiArticle): Article => ({
  title: raw.title,
  author: raw.author_info.display_name,
  publishedAt: new Date(raw.created_at),
});

// 在 react-query 的 select 中使用
const { data } = useQuery({
  queryKey: ['article', id],
  queryFn: () => fetchArticle(id),
  select: transformArticle,
});

// 在 axios interceptor 中使用
axios.get<ApiArticle>(`/articles/${id}`)
  .then(res => transformArticle(res.data));

// 測試：一行 assertion，不需要 render，不需要 mock API
expect(transformArticle(apiResponse)).toEqual({ ... });
```

### 適用情境

- API response 欄位名稱或巢狀結構與元件 props 不一致
- 同一份資料在不同元件中需要不同形狀
- 轉換邏輯包含條件判斷或預設值填充

### 放置位置

轉換函式與使用它的 query hook 或 service 放在一起並 export

## Pattern 5：顯式依賴優先

### 原則

偏好 prop drilling 而非隱式注入（global store、context、provide/inject）。

### 為什麼是可測試性問題

```
# 隱式依賴——測試前要設置整個 provider 樹
<StoreProvider>
  <RouterProvider>
    <ThemeProvider>
      <Component />        ← 三層 mock wrapper
    </ThemeProvider>
  </RouterProvider>
</StoreProvider>

# 顯式依賴——直接傳 props
<Component data={...} onAction={...} />   ← 零 wrapper
```

### Tradeoff 判斷

顯式傳遞的認知負擔 < 隱式注入的除錯與測試成本時，選擇 prop drilling。

只有當 prop 穿越 3 層以上且中間層完全不使用該 prop 時，才考慮注入機制。即便如此，也優先考慮元件結構重組（composition）而非引入新的隱式依賴。

## 設計自檢

寫完元件後，回答這些問題：

1. 這個元件的測試需要幾個 mock？ → 目標是零
2. 測試開頭是在組裝 props 物件，還是在 mock API / 包 Provider？ → 應該是前者
3. 把元件搬到另一個專案，需要帶走哪些依賴？ → 越少越好
4. 新成員看 props interface，能否在 30 秒內分辨業務資料與 UI 控制？ → 應該能

## 常見錯誤

| 錯誤                                            | 修正                                                     |
| ----------------------------------------------- | -------------------------------------------------------- |
| 元件一開始就分離 UI / Side-Effect 兩層          | 預設不分離，等到整合痛點出現再分                         |
| 為了避免 prop drilling 而過早引入 context/store | 先嘗試組合（composition），確認 drilling 超過 3 層再考慮 |
| Domain data 散落在 props 中與 config 混雜       | 3 個以上同源欄位就收斂為 aggregate                       |
| 測試需要 mock API/store 才能跑                  | 職責邊界畫錯了，回到 Pattern 1 重新檢視                  |
| 資料轉換邏輯寫在元件的 render 路徑中            | 抽成純函式，獨立測試 input/output                        |
