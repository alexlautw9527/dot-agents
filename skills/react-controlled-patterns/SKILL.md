---
name: react-controlled-patterns
description: Use when designing React form component APIs, implementing input handling, or encountering "changing from uncontrolled to controlled" warnings. Covers controlled, uncontrolled, and hybrid patterns.
---

# React 受控/不受控元件模式

## 概述

**受控 (Controlled)** = React state 是唯一資料來源 (value + onChange)
**不受控 (Uncontrolled)** = DOM 是資料來源 (ref + defaultValue)
**混合 (Hybrid)** = 透過 prop 偵測支援兩種模式

核心原則：**每個元件實例只能選擇一種模式，生命週期內絕不切換。**

## 何時使用

```dot
digraph decision {
    rankdir=TB;
    node [shape=diamond];

    "需要即時驗證或格式化？" -> "受控" [label="是"];
    "需要即時驗證或格式化？" -> "需要與非 React 程式整合？" [label="否"];
    "需要與非 React 程式整合？" -> "不受控" [label="是"];
    "需要與非 React 程式整合？" -> "正在建立可重用元件？" [label="否"];
    "正在建立可重用元件？" -> "混合模式" [label="是"];
    "正在建立可重用元件？" -> "受控（較安全的預設）" [label="否"];

    "受控" [shape=box];
    "不受控" [shape=box];
    "混合模式" [shape=box];
    "受控（較安全的預設）" [shape=box];
}
```

| 情境 | 建議模式 |
|------|----------|
| 即時驗證的表單 | 受控 |
| 需要格式化的輸入（電話、金額） | 受控 |
| 簡單表單，只在送出時驗證 | 不受控 |
| 檔案上傳 | 不受控（無受控 API） |
| 與 jQuery/vanilla JS 整合 | 不受控 |
| Design System 元件 | 混合 |

## 受控模式

父元件擁有 state，子元件是 props 的純渲染函式。

```tsx
// 父元件
const [value, setValue] = useState('');

<Input value={value} onChange={setValue} />

// 子元件
interface InputProps {
  value: string;
  onChange: (value: string) => void;
}

function Input({ value, onChange }: InputProps) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
```

**特性：**
- `value` 永遠有定義（絕不是 `undefined`）
- 每次按鍵都會觸發父元件 re-render
- 驗證/格式化在父元件的 onChange handler 處理

## 不受控模式

DOM 擁有 state，需要時用 ref 讀取值。

```tsx
// 父元件
const inputRef = useRef<HTMLInputElement>(null);

const handleSubmit = () => {
  const value = inputRef.current?.value;
  // 使用 value
};

<Input ref={inputRef} defaultValue="初始值" />

// 子元件
const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ defaultValue }, ref) => {
    return <input ref={ref} defaultValue={defaultValue} />;
  }
);
```

**特性：**
- `defaultValue` 只在 mount 時生效（re-render 時被忽略）
- 輸入時不會觸發 re-render
- 透過 ref 命令式地讀取值

## 混合模式（Design System 元件）

透過偵測傳入的 props 來支援兩種模式。

```tsx
interface InputProps {
  // 受控模式
  value?: string;
  onChange?: (value: string) => void;
  // 不受控模式
  defaultValue?: string;
}

function Input({ value, defaultValue, onChange }: InputProps) {
  // 在 mount 時偵測模式（只偵測一次）
  const isControlled = useRef(value !== undefined).current;
  const [internalValue, setInternalValue] = useState(defaultValue ?? '');

  // 開發環境警告模式切換
  if (process.env.NODE_ENV !== 'production') {
    const wasControlled = useRef(isControlled).current;
    if (wasControlled !== (value !== undefined)) {
      console.error(
        'Input 從 %s 切換到 %s。元件不應切換模式。',
        wasControlled ? '受控' : '不受控',
        wasControlled ? '不受控' : '受控'
      );
    }
  }

  const actualValue = isControlled ? value : internalValue;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    if (!isControlled) {
      setInternalValue(newValue);
    }
    onChange?.(newValue);
  };

  return <input value={actualValue} onChange={handleChange} />;
}
```

**關鍵規則：**
1. 用 `useRef` 偵測模式（不是 `useMemo`）— 必須跨 render 穩定
2. 模式由 `value !== undefined` 決定，不是 truthy/falsy
3. 空字串 `""` = 受控；`undefined` = 不受控
4. mount 後絕不讀取 `defaultValue`

## API 設計指南

設計元件 API 時：

```tsx
// ✅ 好：清楚分離
interface ControlledProps {
  value: string;
  onChange: (value: string) => void;
}

interface UncontrolledProps {
  defaultValue?: string;
  onChange?: (value: string) => void;  // optional callback
}

type InputProps = ControlledProps | UncontrolledProps;

// ❌ 壞：語意模糊
interface InputProps {
  value?: string;           // undefined 是不受控還是空值？
  defaultValue?: string;    // 兩個都傳會怎樣？
  onChange?: (value: string) => void;
}
```

**命名慣例：**

| 受控 | 不受控 |
|------|--------|
| `value` | `defaultValue` |
| `checked` | `defaultChecked` |
| `selected` | `defaultSelected` |
| `open` | `defaultOpen` |

## 常見錯誤

### 1. 切換模式

```tsx
// ❌ 壞：undefined -> string = 模式切換
const [value, setValue] = useState<string | undefined>(undefined);
<Input value={value} onChange={setValue} />

// ✅ 好：永遠是 string
const [value, setValue] = useState('');
<Input value={value} onChange={setValue} />
```

### 2. 混淆空字串與 undefined

```tsx
// ❌ 壞：把空字串當 falsy
const isControlled = !!value;  // '' 是 falsy 但「是」受控

// ✅ 好：明確檢查 undefined
const isControlled = value !== undefined;
```

### 3. 重新讀取 defaultValue

```tsx
// ❌ 壞：期待 defaultValue 改變時重設
useEffect(() => {
  setInternalValue(defaultValue);  // 這違背了設計意圖
}, [defaultValue]);

// ✅ 好：需要重設時用 key 強制 remount
<Input key={resetKey} defaultValue={initialValue} />
```

### 4. 受控模式缺少 onChange

```tsx
// ❌ 壞：受控但唯讀（React 會警告）
<Input value={value} />

// ✅ 好：提供 onChange 或使用 readOnly
<Input value={value} onChange={setValue} />
<Input value={value} readOnly />
```

### 5. 同時使用 value 和 defaultValue

```tsx
// ❌ 壞：哪個生效？
<Input value={value} defaultValue="初始值" />

// ✅ 好：二選一
<Input value={value} onChange={setValue} />
<Input defaultValue="初始值" />
```

## 快速參考

| 問題 | 受控 | 不受控 |
|------|------|--------|
| 誰擁有 state？ | 父元件 | DOM |
| 初始值 prop | `value` | `defaultValue` |
| 讀取當前值 | 從 state | 透過 ref |
| 更新值 | `setState` | 直接操作 DOM |
| 輸入時 re-render | 是 | 否 |
| 驗證時機 | 即時 | 送出時 |
| 檔案輸入 | 不支援 | 必須使用 |

## 不適用情境

- Server Components（無 state/refs）
- 無使用者輸入的靜態內容
- 樣式/排版決策
