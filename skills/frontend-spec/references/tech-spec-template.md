# [功能名稱] - Spec（詳細版）

```hint
此文件由 draft 複製而來，AI 補充各元件的 Component API、Pseudo code、Side-effect Unit 規劃
```

## 資料流圖

```mermaid
flowchart TB
    subgraph Source["Data Source"]
        API[REST / GraphQL / Other]
    end

    subgraph Access["Data Access Layer"]
        Fetcher[SideEffectUnit]
    end

    subgraph State["State Layer"]
        Container[Container]
    end

    subgraph Presentation["Presentation Layer"]
        CompA[ComponentA]
        CompB[ComponentB]
    end

    API --> Fetcher
    Fetcher -->|data| Container
    Container -->|props| CompA
    Container -->|props| CompB
    CompA -.->|onEvent| Container
    CompB -.->|onEvent| Container
```

---

## State 規劃

### URL State

| 參數 | 類型 | 說明 |
|------|------|------|
| | | |

### Server State

| 資料 | 來源 | 說明 |
|------|------|------|
| | | |

### Global State

| 狀態 | 說明 |
|------|------|
| | |

### Local UI State

| 狀態 | 元件 | 說明 |
|------|------|------|
| | | |

---

## Side-effect Unit 規劃

| Unit | 職責 | 實作方式 | Transform | 位置 |
|------|------|---------|-----------|------|
| `xxxData` | 資料獲取 | React Query / Apollo / axios / fetch | `transformXxxData`（與 Unit 同檔） | `[適合位置]` |

```hint
實作方式範例（依專案技術棧選擇，不限於此）：
- React Query：useQuery / useMutation，搭配 axios 或 fetch
- Apollo Client：useQuery / useMutation，搭配 GraphQL query/mutation
- 純 axios / fetch：自管 loading/error state
- SWR：useSWR，搭配 fetcher 函式

transform 函式與使用它的 Side-effect Unit 放在同一個檔案並 export。
若 transform 被多個 Unit 共用，才考慮抽到獨立檔案。
```

---

## 元件樹狀結構

```
[FeaturePage]
├── [FeatureContainer]
│   ├── [ComponentA]
│   └── [ComponentB]
└── [SharedComponent]
```

---

## `[FeatureContainer]` 規格

### 功能關鍵點

```hint
從 draft 複製使用者填寫的功能關鍵點
```

### 事件處理

```typescript
const handleXxx = () => {
  // what, not how
};
```

---

## `[ComponentA]` 規格

### 功能關鍵點

### Component API

| Prop | 型別 | Required | 說明 |
|------|------|----------|------|
| `data` | `EntityData` | ✓ | domain aggregate |
| `isLoading` | `boolean` | | |
| `onAction` | `() => void` | | |

**受控/非受控：** Controlled / Uncontrolled / Hybrid

### 依賴 UI 元件

-

---

## 模組結構

元件、邏輯單元、型別的分組方式（不指定具體目錄或檔名，由框架慣例決定）：

- **Presentation**：列出各元件名稱
- **Logic**：列出各 Side-effect Unit / Composable / Hook 名稱
- **Types**：列出共用型別定義

---

## 邊界情況處理

| 情況 | 處理方式 |
|------|---------|
| 資料載入中 | |
| 資料為空 | |
| API 錯誤 | |
