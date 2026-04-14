# Figma 屬性 → CSS Computed Value 對照表

解析 `get_design_context` 回傳結果時，用此表將 Figma 欄位對應至
`evaluate_script` 要查詢的 CSS 屬性。

---

## 判斷 Node 類型（決定 preset）

| 條件 | 套用 preset |
|---|---|
| `type === "TEXT"` | `text` |
| `layoutMode === "HORIZONTAL"` 或 `"VERTICAL"` | `container` |
| `fills[0].type === "IMAGE"` | `image` |
| 其餘有 fills 的 frame | `surface` |

一個 node 可能同時符合多個類型（例如有文字的卡片）。
此時對容器套 `container`，對內部文字子 node 另外套 `text`。

---

## 間距

| Figma 欄位 | CSS 屬性 |
|---|---|
| `paddingTop` | `padding-top` |
| `paddingRight` | `padding-right` |
| `paddingBottom` | `padding-bottom` |
| `paddingLeft` | `padding-left` |
| `itemSpacing`（auto layout 垂直） | `row-gap` 或 `gap` |
| `itemSpacing`（auto layout 水平） | `column-gap` 或 `gap` |
| `counterAxisSpacing` | 反向軸的 gap |

Figma 使用 **px 整數**；CSS computed value 為 `"16px"` 字串。比對前去掉 `"px"`。

---

## 字體

| Figma 欄位 | CSS 屬性 |
|---|---|
| `style.fontSize` | `font-size` |
| `style.fontWeight` | `font-weight` |
| `style.fontFamily` | `font-family` |
| `style.lineHeightPx` | `line-height` |
| `style.letterSpacing` | `letter-spacing` |
| `style.textAlignHorizontal` | `text-align` |
| `style.textTransform` | `text-transform` |
| `style.textDecoration` | `text-decoration` |

注意：
- `fontWeight` 為數字（400、700）；CSS computed value 也是數字字串 `"700"`。
- `lineHeightPx` 為絕對 px 值；CSS 可能回傳 `"normal"` 或 px 值。
- `letterSpacing` 有兩種形式：
  - Figma 以 **px** 表示 → CSS 對應 px 字串，可直接比對。
  - Figma 以 **%** 表示（設計 token 常見，如 `4%`）→ CSS 實作建議用 `em`：
    `Figma letterSpacing% ÷ 100 = em 值`（例：4% → `letter-spacing: 0.04em`）
    `em` 單位隨 font-size 自動縮放，不需要每個元素各自換算 px，優於硬寫 px 值。
- `fontFamily` 可能含 fallback stack，只比對第一個字族名稱。

---

## 顏色

| Figma 欄位 | CSS 屬性 |
|---|---|
| `fills[0]`（solid）→ `{r,g,b,a}` | `background-color`（容器）或 `color`（文字） |
| `strokes[0]` → `{r,g,b,a}` | `border-color` |

### 顏色換算

Figma 以浮點數 `[0, 1]` 表示色頻，換算為 0–255：
```
r255 = Math.round(figmaColor.r * 255)
g255 = Math.round(figmaColor.g * 255)
b255 = Math.round(figmaColor.b * 255)
```

CSS computed 格式：`"rgb(255, 255, 255)"` 或 `"rgba(255, 255, 255, 1)"`。

```
expected = `rgb(${r255}, ${g255}, ${b255})`
// 若 alpha < 1：
expected = `rgba(${r255}, ${g255}, ${b255}, ${Math.round(figmaColor.a * 100) / 100})`
```

### Gradient

Figma `fills[0].type === "GRADIENT_LINEAR"` 等不直接對應 CSS `background-color`；
此時查 `background-image`，與 Figma gradient stops 做視覺比對（不做數值比對）。

---

## Border / Stroke

| Figma 欄位 | CSS 屬性 |
|---|---|
| `cornerRadius` | `border-radius` |
| `topLeftRadius` | `border-top-left-radius` |
| `topRightRadius` | `border-top-right-radius` |
| `bottomLeftRadius` | `border-bottom-left-radius` |
| `bottomRightRadius` | `border-bottom-right-radius` |
| `strokeWeight` | `border-width` |
| `strokes[0].color` | `border-color` |
| `strokeAlign` | 無直接對應（INSIDE/OUTSIDE 影響視覺但 CSS 無此屬性） |

注意：
- `cornerRadius` 為統一圓角；若各角不同，使用四個個別欄位。
- CSS computed `border-radius` 可能回傳 `"8px"` 或 `"8px 4px 8px 4px"`，依實際值而定。

---

## Box Shadow / 陰影

Figma `effects` 陣列中 `type === "DROP_SHADOW"` 的項目：

```
effects[0] = {
  type: "DROP_SHADOW",
  color: { r, g, b, a },
  offset: { x, y },
  radius,   // blur
  spread,
}
```

換算為 CSS `box-shadow`：
```
`${offsetX}px ${offsetY}px ${blur}px ${spread}px rgba(${r255}, ${g255}, ${b255}, ${a})`
```

CSS computed 格式一致，可直接字串比對（允許空格差異）。

`INNER_SHADOW` 對應 `box-shadow: inset ...`。

---

## Opacity

| Figma 欄位 | CSS 屬性 |
|---|---|
| `opacity` | `opacity` |

Figma 為 `0–1` 浮點數；CSS computed 也是 `"0.5"` 字串。

---

## 尺寸

| Figma 欄位 | CSS 屬性 |
|---|---|
| `width` | `width`（bounds.width 更準確） |
| `height` | `height`（bounds.height 更準確） |
| `minWidth` | `min-width` |
| `maxWidth` | `max-width` |
| `minHeight` | `min-height` |
| `maxHeight` | `max-height` |

注意：
- CSS computed `width`/`height` 不一定準確（可能受 flex/grid 影響）。
- 優先用 `extract_styles.js` 回傳的 `bounds.width` / `bounds.height`（來自 `getBoundingClientRect`）與 Figma 的 `absoluteBoundingBox` 比對。

---

## 誤差容忍規則

| 屬性 | 最大可接受誤差 |
|---|---|
| 間距 / 尺寸 / border-radius | ±1 px（sub-pixel 捨入） |
| font-size | 完全一致 |
| font-weight | 完全一致 |
| 色頻值 | ±1（浮點數捨入） |
| line-height | ±1 px 或 `"normal"` ↔ 設計值 |
| opacity | ±0.01 |
| box-shadow offset/blur | ±1 px |

---

## get_design_context 主要路徑速查

```
node.type                              // "TEXT" | "FRAME" | "COMPONENT" ...
node.layoutMode                        // "HORIZONTAL" | "VERTICAL" | "NONE"
node.paddingTop/Right/Bottom/Left
node.itemSpacing
node.counterAxisSpacing
node.cornerRadius
node.topLeftRadius / topRightRadius / bottomLeftRadius / bottomRightRadius
node.strokeWeight
node.opacity
node.width / node.height
node.absoluteBoundingBox.width/height  // 實際渲染尺寸
node.fills[].type                      // "SOLID" | "GRADIENT_LINEAR" | "IMAGE"
node.fills[].color.r/g/b/a
node.strokes[].color.r/g/b/a
node.effects[].type                    // "DROP_SHADOW" | "INNER_SHADOW" | "LAYER_BLUR"
node.effects[].color.r/g/b/a
node.effects[].offset.x/y
node.effects[].radius
node.effects[].spread
node.style.fontSize
node.style.fontWeight
node.style.fontFamily
node.style.lineHeightPx
node.style.letterSpacing
node.style.textAlignHorizontal
node.style.textTransform
node.style.textDecoration
```
