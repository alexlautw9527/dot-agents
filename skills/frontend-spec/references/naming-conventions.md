# Component Naming Conventions

跨框架通用的元件命名原則。框架特定規範（如 React Hook 前綴、styled-components `$` 前綴）由 adapter 定義。

---

## Side-effect Unit

命名模式由框架決定，core spec 使用功能描述性名稱（名詞），adapter 翻譯為框架慣例。

| 框架 | 命名模式 | 範例 |
|------|---------|------|
| React Hook | `use + 名詞` | `useCourses`, `useCart` |
| Vue Composable | `use + 名詞` | `useCourses`, `useCart` |
| Angular Service | `名詞 + Service` | `CoursesService`, `CartService` |
| 純函式 / fetch | `動詞 + 名詞` 或 `名詞` | `fetchCourses`, `coursesApi` |

---

## Boolean Props（元件介面）

語意模板：`(is | should | has) + 主體 + (n. | adj. | v.p.p.)`

- 主體若為元件本身則省略
- 純形容詞不加 `is`（與 HTML attribute 一致）
- 子區塊的顯示控制：`show + 子區塊名稱`

```
✅ disabled, active          ← 純形容詞，不加 is
✅ isDarkMode, isSubscribed  ← is + 名詞/形容詞
✅ isCourseBought            ← is + 主體 + 過去分詞
✅ showHeader, showModal     ← show + 子區塊名稱

❌ isActive     ← 純形容詞不加 is
❌ darkMode     ← 名詞前要加 is
```

---

## Event Props（元件介面）

三種模式，**優先使用「使用者意圖」**：

| 模式 | 格式 | 使用時機 |
|------|------|---------|
| 使用者意圖（推薦） | `on + Action` | 從使用者意圖出發 |
| 子元件事件 | `on + SubComponentName + EventName` | 特定子區塊觸發 |
| 原生事件 | `on + EventName` | 對應 DOM 事件 |

```
✅ onLogin, onCheckout, onDelete    ← 使用者意圖
✅ onBookmarkButtonClick            ← SubComponent + EventName（順序：Sub→Event）
✅ onClick, onChange                ← 原生事件

❌ onClickBookmarkButton            ← 順序錯誤（Event→Sub）
❌ onChangeSearch                   ← 順序錯誤
```

---

## Render Props（元件介面）

格式：`名詞 + Render`（以名詞命名呈現的內容，加後綴 `Render`）

```
✅ customControlsRender
✅ descriptionRender

❌ renderCustomControls   ← 動詞開頭
❌ description            ← 缺少 Render 後綴
```

---

## Event Handler（元件內部實作）

- 推薦：`handle + EventName`
- 不可使用 `on` 開頭（`on` 前綴保留給元件介面）

```
✅ handleClick, handleChange, handleBookmarkButtonClick
✅ toggleTooltip   ← 動詞開頭也可接受

❌ onClick, onChange   ← on 前綴保留給 props interface
```

---

## Higher-Order Function for Event Handler

格式：`make + EventName + Handler`

```
✅ makeClickHandler
✅ makeBookmarkButtonClickHandler

❌ createClickHandler   ← 使用 create 而非 make
❌ makeHandleChange     ← 兩個動詞
```

---

## Domain Data Aggregate

3 個以上來自同一 domain entity 的欄位，收斂為一個具名 aggregate，與 UI config props 區隔。

```
❌ 散落版：
{ title, description, creatorName, publishedAt, className, onClick, showBookmarkButton }

✅ 收斂版：
{
  article: { title, description, creatorName, publishedAt },
  className,
  onClick,
  showBookmarkButton
}
```

判斷標準：欄位生命週期一致（同時出現、同時為空）→ 收斂為 aggregate。

---

## 總覽

| 位置 | 前綴/後綴 | 範例 |
|------|---------|------|
| 元件 event props | `on` | `onLogin`, `onClick` |
| 元件 boolean props | `is/has/should/show` | `isActive`, `showHeader` |
| 元件 render props | 名詞 + `Render` | `descriptionRender` |
| 內部 event handler | `handle` | `handleClick` |
| Higher-order handler | `make...Handler` | `makeClickHandler` |
| Side-effect Unit | `use + 名詞`（React/Vue） | `useCart` |
