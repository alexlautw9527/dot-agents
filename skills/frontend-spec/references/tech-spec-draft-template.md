# [功能名稱] - Draft

## 資料流圖

```mermaid
flowchart TB
    subgraph Source["Data Source"]
        API[REST / GraphQL / Other]
    end

    subgraph Access["Data Access Layer"]
        Fetcher[Side-effect Unit<br/>資料獲取 + transform<br/>error handle / cache]
    end

    subgraph State["State Layer"]
        Container[Container<br/>狀態管理 + 事件處理]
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

```hint
實線箭頭：資料傳遞。虛線箭頭：事件回調。依實際功能調整節點。
```

---

## State 規劃

### URL State（路由參數 / Query String）

| 參數 | 類型 | 說明 |
|------|------|------|
| | | |

### Server State（遠端資料）

| 資料 | 來源 | 說明 |
|------|------|------|
| | | |

### Global State（跨元件持久化）

| 狀態 | 說明 |
|------|------|
| | |

### Local UI State（元件內部）

| 狀態 | 元件 | 說明 |
|------|------|------|
| | | |

---

## Shared Context 設計

```hint
若有跨多層元件共享的狀態，在此規劃。
若不需要，標註「本功能不需要 Shared Context」。
```

---

## 元件樹狀結構

```
[FeaturePage]
├── [FeatureContainer]           # Container
│   ├── [ComponentA]             # Presentational
│   │   └── [SubComponentA1]     # Presentational
│   └── [ComponentB]             # Presentational
└── [SharedComponent]            # Presentational
```

---

## 元件職責表

```hint
各元件各一個 section。使用者填寫「功能關鍵點」欄位。
```

### `[FeatureContainer]`

| 屬性 | 內容 |
|------|------|
| 類型 | Container |
| 職責 | 資料獲取、狀態管理、事件處理 |
| 功能關鍵點 | **[使用者填寫]** |

---

### `[ComponentA]`

| 屬性 | 內容 |
|------|------|
| 類型 | Presentational |
| 職責 | |
| 功能關鍵點 | **[使用者填寫]** |

---

### `[ComponentB]`

| 屬性 | 內容 |
|------|------|
| 類型 | Presentational |
| 職責 | |
| 功能關鍵點 | **[使用者填寫]** |

---

## AI 補充與問題

### 補充項目

-

### 待確認問題

-

### 技術風險與模糊地帶

-
