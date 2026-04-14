---
name: solo-leveling
description: Identifies knowledge worth learning personally in the AI era. Uses five dimensions (risk, non-delegability, leverage, compounding, existential value) to recommend priority learning investments. User-invokable.
user_invokable: true
---

**識別那些讓你成為你的知識** — AI 能代勞的越多，你是誰就越重要。

## 執行邏輯

**輸入來源**（三選一）：

1. 直接指定：用戶給定知識點名稱
2. 文件抽取：從指定文件抽取潛在知識點
3. 對話抽取（預設）：從當前對話識別知識點

**流程**：

<RULES>
1. 讀取 [references/context.md](references/context.md) 取得使用者情境（角色、目標、已有技能）
2. 根據情境調整 [references/dimensions.md](references/dimensions.md) 的判定標準
3. 提取潛在知識點
4. 將各個潛在知識點評估五維度
5. 按規則分類輸出
</RULES>

**五維度查表**：

強制讀取 [references/dimensions.md](references/dimensions.md)

| 維度 | 核心問題 | 判定 |
|------|----------|------|
| 風險 | 不懂會造成不可逆損失嗎？ | 是/否 |
| 不可委託 | 必須你親自懂嗎？ | 核心/底蘊/驗證/委託 |
| 槓桿 | 學了能撬動什麼？ | code/media/capital/無 |
| 複利 | 會隨時間累積增值嗎？ | 是/否 |
| 存在 | 能讓你活得更好嗎？ | 是/否 |

強制輸出每個知識點五維度初評

```text
[知識點: 名稱]
├─ 風險: 是/否
├─ 不可委託: 核心/底蘊/驗證/委託
├─ 槓桿: code/media/capital/無
├─ 複利: 是/否
├─ 存在: 是/否
└─ 優先級: 重倉/配置/淺嚐/跳過
```

**分類規則**（依序檢查）：

```
重倉：風險=是 OR (不可委託=核心 AND 存在=是)
配置：複利=是 AND (不可委託=核心 OR 底蘊)
淺嚐：槓桿!=無 AND 不可委託=驗證
跳過：其餘
```

## 最終結果

只列標題，不展開

```
## Solo-Leveling Roadmap

### 重倉
> 改變你是誰的知識/防範高風險
1. **知識點** — 一句話說明原因

### 配置
> 長期複利的知識
1. **知識點** — 一句話說明原因

### 淺嚐
> 快速回報的工具性知識
1. **知識點** — 一句話說明原因

### 跳過
1. **知識點** — 一句話說明原因

你想展開哪些知識點?
```

## 展開結構

用戶選擇展開時：

1. **核心概念**：2-3 句定義
2. **為什麼值得投資**：連結評估維度
3. **如何應用**：具體步驟或範例
4. **常見誤區**：避坑指南
