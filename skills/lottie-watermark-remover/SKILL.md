---
name: lottie-watermark-remover
description: 移除 Lottie JSON 檔案中的浮水印層。當使用者提到移除 Lottie 浮水印、清理 Lottie 檔案、刪除 lottielab 浮水印，或處理 Lottie JSON 中不需要的 overlay 層時觸發。即使使用者只說「把浮水印拿掉」且上下文涉及 Lottie 檔案，也應觸發。
---

# Lottie Watermark Remover

移除 Lottie JSON 檔案中的浮水印層（如 lottielab.com 免費版產生的浮水印）。

## 關鍵判斷：哪一層是浮水印？

浮水印層通常是 **不含 refId 的 shape layer（ty=4）**，而主要內容層是 **含 refId 的 precomp layer（ty=0）**。

### 辨識規則

1. 先列出所有 top-level layers：`nm`、`ty`、`refId`
2. 判斷哪一層是浮水印：
   - 浮水印特徵：`ty=4`（shape layer）、無 `refId`、`nm` 可能含 "Group Layer" 等泛用名稱
   - 主要內容特徵：`ty=0`（precomp）、有 `refId` 指向 assets、`nm` 可能含服務商名稱（如 "lottielab.com"）
3. **注意**：`nm` 欄位不可靠！服務商名稱（如 "lottielab.com"）常出現在**主要內容層**，而非浮水印層。不要看到服務商名字就認定是浮水印。

### 常見陷阱

```
❌ bad: nm="lottielab.com" → 判定為浮水印（錯！這通常是主要內容）
✅ good: ty=4 且無 refId → 判定為浮水印
```

## 執行步驟

```python
import json

with open(LOTTIE_PATH) as f:
    data = json.load(f)

# Step 1: 列出所有 top-level layers
for i, layer in enumerate(data['layers']):
    print(f'[{i}] nm="{layer.get("nm","")}" ty={layer.get("ty","")} refId={layer.get("refId","")}')

# Step 2: 確認後移除浮水印層（ty=4 且無 refId 的層）
# 務必先向使用者確認哪一層是浮水印再移除！
```

## 移除後清理

移除浮水印層後，檢查是否有孤立的 assets（未被任何剩餘 layer 引用）：

```python
# 遞迴收集所有被引用的 refId
def collect_refs(obj):
    refs = set()
    if isinstance(obj, dict):
        if 'refId' in obj:
            refs.add(obj['refId'])
        for v in obj.values():
            refs |= collect_refs(v)
    elif isinstance(obj, list):
        for item in obj:
            refs |= collect_refs(item)
    return refs

# 從 layers 開始收集，再從被引用的 assets 中遞迴收集
used = collect_refs(data['layers'])
changed = True
while changed:
    changed = False
    for asset in data['assets']:
        if asset.get('id') in used:
            new_refs = collect_refs(asset) - used
            if new_refs:
                used |= new_refs
                changed = True

data['assets'] = [a for a in data['assets'] if a.get('id') in used]
```

## 驗證

移除後確認：

1. 剩餘的 layers 數量正確
2. 主要內容層仍存在且 refId 指向的 asset 仍在
3. 檔案可正常載入（結構完整）
