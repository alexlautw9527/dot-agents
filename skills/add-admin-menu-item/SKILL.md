---
name: add-admin-menu-item
description: 引導工程師在 meepshop 後台新增 Menu Item。涵蓋 meep-nx、meep-lerna、admin 三個專案的 menu 配置與 nginx 路由。完整的決策流程、跨專案 checklist 與 review loop。
---

# 新增後台 Menu Item

## 鐵律

```
在確認「目標專案」、「menu 群組」、「URL 路徑」三項之前，
絕對不能開始修改任何程式碼。
跨專案導航的 URL 規則一旦搞錯，三個專案都要重改。
```

<HARD-GATE>
在回答以下三個前置問題之前，不得修改任何程式碼：
1. 新頁面放在哪個專案？（meep-nx / meep-lerna / admin）
2. 屬於哪個 menu 群組？（analytics / member / marketing / ...）
3. URL 路徑是什麼？（lerna/admin 連到 nx 時需要 /v2 前綴嗎？）

任何一項用猜的就動手，都會造成跨專案 URL 不一致，需要三個 repo 一起 rollback。
</HARD-GATE>

## 執行清單

為以下每一項建立 TodoWrite 任務，依序完成：

1. **確認前置資訊** — 回答 HARD-GATE 三個問題，確認目標專案、menu 群組、URL 路徑、權限邏輯
2. **判斷 nginx 需求** — 確認新路徑是否為動態路由，決定是否需要新增 nginx location
3. **修改 meep-nx** — StoreSettingsContext.tsx 加 enum + 權限；useMenuList.tsx 加 URL + menu item
4. **新增 meep-nx i18n** — 8 個語言檔 `apps/admin/public/locales/common/*.json` 全部加入 key
5. **修改 meep-lerna** — useMenuList.ts 加 menu、URL（含 /v2）、EXTERNAL_URLS、enabledList 權限
6. **新增 meep-lerna i18n** — 8 個語言檔 `meepshop/locales/locales/admin/common/*.json` 全部加入 key
7. **修改 admin（舊版）** — Menu.js 加 menu + URL；constants.js 加 SWITCH_TO_EXTERNAL_PATH
8. **新增 admin i18n** — 8 個語言檔 `source/public/locales/*.json` 全部加入 key
9. **修改 nginx（如需要）** — config/nginx.conf 加 location block
10. **執行跨專案 Review** — 逐項驗證 Review Checklist，確認三專案一致性

## 決策流程

```dot
digraph add_menu_item {
    rankdir=TB;

    "開始：收到新增 menu item 需求" [shape=doublecircle];
    "三項前置確認完成？\n(專案 / 群組 / URL)" [shape=diamond];
    "詢問並記錄三項前置資訊" [shape=box];
    "動態路由？\n(URL 含 [param])" [shape=diamond];
    "標記：需要 nginx location block" [shape=box];
    "標記：nginx 無需調整" [shape=box];
    "修改 meep-nx\n(enum + 權限 + URL + menu item)" [shape=box];
    "meep-nx i18n\n(8 個語言檔)" [shape=box];
    "修改 meep-lerna\n(menu + URL/v2 + EXTERNAL_URLS + enabledList)" [shape=box];
    "meep-lerna i18n\n(8 個語言檔)" [shape=box];
    "修改 admin 舊版\n(Menu.js + constants.js)" [shape=box];
    "admin i18n\n(8 個語言檔)" [shape=box];
    "需要 nginx 調整？" [shape=diamond];
    "修改 nginx.conf\n加 location block" [shape=box];
    "執行 Review Checklist" [shape=box];
    "Review 全部通過？" [shape=diamond];
    "修正失敗項目" [shape=box];
    "迭代超過 3 次？" [shape=diamond];
    "回報卡點，請 user 介入" [shape=box];
    "回報完成" [shape=doublecircle];

    "開始：收到新增 menu item 需求" -> "三項前置確認完成？\n(專案 / 群組 / URL)";
    "三項前置確認完成？\n(專案 / 群組 / URL)" -> "修改 meep-nx\n(enum + 權限 + URL + menu item)" [label="yes"];
    "三項前置確認完成？\n(專案 / 群組 / URL)" -> "詢問並記錄三項前置資訊" [label="no"];
    "詢問並記錄三項前置資訊" -> "三項前置確認完成？\n(專案 / 群組 / URL)";
    "修改 meep-nx\n(enum + 權限 + URL + menu item)" -> "動態路由？\n(URL 含 [param])";
    "動態路由？\n(URL 含 [param])" -> "標記：需要 nginx location block" [label="yes"];
    "動態路由？\n(URL 含 [param])" -> "標記：nginx 無需調整" [label="no"];
    "標記：需要 nginx location block" -> "meep-nx i18n\n(8 個語言檔)";
    "標記：nginx 無需調整" -> "meep-nx i18n\n(8 個語言檔)";
    "meep-nx i18n\n(8 個語言檔)" -> "修改 meep-lerna\n(menu + URL/v2 + EXTERNAL_URLS + enabledList)";
    "修改 meep-lerna\n(menu + URL/v2 + EXTERNAL_URLS + enabledList)" -> "meep-lerna i18n\n(8 個語言檔)";
    "meep-lerna i18n\n(8 個語言檔)" -> "修改 admin 舊版\n(Menu.js + constants.js)";
    "修改 admin 舊版\n(Menu.js + constants.js)" -> "admin i18n\n(8 個語言檔)";
    "admin i18n\n(8 個語言檔)" -> "需要 nginx 調整？";
    "需要 nginx 調整？" -> "修改 nginx.conf\n加 location block" [label="yes"];
    "需要 nginx 調整？" -> "執行 Review Checklist" [label="no"];
    "修改 nginx.conf\n加 location block" -> "執行 Review Checklist";
    "執行 Review Checklist" -> "Review 全部通過？";
    "Review 全部通過？" -> "回報完成" [label="yes"];
    "Review 全部通過？" -> "修正失敗項目" [label="no"];
    "修正失敗項目" -> "迭代超過 3 次？";
    "迭代超過 3 次？" -> "回報卡點，請 user 介入" [label="yes"];
    "迭代超過 3 次？" -> "執行 Review Checklist" [label="no"];
}
```

---

## 關鍵規則（URL 鐵律）

```
meep-nx 內部 URL：不加 /v2
lerna / admin 連到 nx：URL 必須加 /v2 前綴
nx 內部導航：用 <Link>
跨專案導航：用 <a>
```

| 情境 | 規則 | 錯誤範例 | 正確範例 |
|------|------|---------|---------|
| meep-nx 內部 URL | 不加 `/v2` | `/v2/user-analytics` | `/user-analytics` |
| lerna/admin 連到 nx | URL 加 `/v2` | `/user-analytics` | `/v2/user-analytics` |
| nx 內部導航 | 用 `<Link>` | `<a href=...>` | `<Link href=...>` |
| 跨專案導航 | 用 `<a>` | `<Link href=...>` | `<a href=...>` |

---

## 跳步藉口與反駁

| 藉口 | 現實 |
|------|------|
| "admin 舊版應該快廢棄了，不用改吧" | 廢棄之前所有用戶仍在使用舊版，漏改會導致舊版 menu 不顯示 |
| "nginx 這個路徑應該不需要特別設定" | 動態路由（含 [param]）不加 location 會 404；靜態路由不確定時也要查 conf 確認 |
| "i18n 只需要加中文就好，其他語言先略" | 其他語系的 key 缺漏會導致 UI 顯示 key 字串（如 `user-analytics`）而非翻譯文字 |
| "meep-lerna 的 EXTERNAL_URLS 不需要加，這不是外部頁面" | lerna 連到 nx 的路徑都要加進 EXTERNAL_URLS，否則導航行為會異常 |
| "權限 true 就好，細節之後再設" | 權限一旦上線就難以後補限制；上線時應確認 isMerchant / isStaff 等條件正確 |
| "只改了兩個專案，另一個之後再補" | 三個專案必須同步部署；缺一個會造成不同版本的 menu 不一致 |

## 危險訊號 — 出現就 STOP，回到流程

- "我先快速改一下 meep-nx，其他之後再補"
- "這個應該不需要 nginx 調整"
- "URL 路徑我猜大概是這樣"
- "i18n 只要加主要語言就好"
- "admin 舊版我不確定在哪，先跳過"
- "EXTERNAL_URLS 不太確定要不要加，先不加"

**這些想法出現代表：STOP。回到 HARD-GATE 確認前置資訊。**

---

## 範例：新增 user-analytics（顧客分析）

### meep-nx

**1. StoreSettingsContext.tsx** — 新增 enum 和權限

```typescript
// PageKeysEnum 新增
USER_ANALYTICS = 'users-analytics',

// permissions 物件新增
[PageKeysEnum.USER_ANALYTICS]: {
  useV2: true,
  permission: Boolean(isMerchant),
},
```

**2. useMenuList.tsx** — 新增 URL 和 menu item

```typescript
// URLS 新增
[PageKeysEnum.USER_ANALYTICS]: '/user-analytics',

// menuItems 的 analytics children 新增
{
  key: PageKeysEnum.USER_ANALYTICS,
  label: <Link href={URLS[PageKeysEnum.USER_ANALYTICS]}>顧客分析</Link>,
},
```

**3. i18n** — `apps/admin/public/locales/common/*.json`（8 個語言檔）

```json
"user-analytics": "顧客分析"
```

---

### meep-lerna

**1. useMenuList.ts** — 新增 menu、URL、權限

```typescript
// MENU_LIST 的 analytics 子陣列新增
['analytics', ['comprehensive-analytics', 'sales-analytics', 'product-analytics', 'page-analytics', 'user-analytics']],

// URLS 新增（連到 nx 要加 /v2）
'user-analytics': '/v2/user-analytics',

// EXTERNAL_URLS 新增
const EXTERNAL_URLS = ['dashboard', 'orders', 'user-analytics'];

// enabledList 新增權限
'user-analytics': Boolean(isMerchant),
```

**2. i18n** — `meepshop/locales/locales/admin/common/*.json`（8 個語言檔）

```json
"user-analytics": "顧客分析"
```

---

### admin（舊版）

**1. Menu.js** — 新增 menu 和 URL

```javascript
// MENU_LIST 的 analytics 子陣列新增
['analytics', ['comprehensive-analytics', 'sales-analytics', 'product-analytics', 'page-analytics', 'user-analytics']],

// URLS 新增（連到 nx 要加 /v2）
'user-analytics': '/v2/user-analytics',
```

**2. constants.js** — 新增外部路徑

```javascript
export const SWITCH_TO_EXTERNAL_PATH = [
  // ...
  '/v2/user-analytics',
];
```

**3. i18n** — `source/public/locales/*.json`（8 個語言檔）

```json
"user-analytics": "顧客分析"
```

---

### nginx

檢查 `config/nginx.conf`，確認新路徑在 meep-nx 路由規則中。

如果是動態路由（如 `/page-analytics/[id]`），需要獨立 location：

```nginx
location ~ ^/page-analytics {
    proxy_set_header Host $domain;
    proxy_pass http://next-admin:14405;
}
```

---

## 跨專案 Review Checklist

完成所有修改後，逐項驗證。全部通過才能回報完成。

**URL 一致性**
- [ ] meep-nx URLS 中的路徑**不含** `/v2`
- [ ] meep-lerna URLS 中的路徑**含** `/v2`
- [ ] admin URLS 中的路徑**含** `/v2`
- [ ] meep-lerna EXTERNAL_URLS 已加入新 key
- [ ] admin constants.js SWITCH_TO_EXTERNAL_PATH 已加入新路徑

**i18n 完整性**
- [ ] meep-nx 8 個語言檔全部加入（`apps/admin/public/locales/common/*.json`）
- [ ] meep-lerna 8 個語言檔全部加入（`meepshop/locales/locales/admin/common/*.json`）
- [ ] admin 8 個語言檔全部加入（`source/public/locales/*.json`）

**權限**
- [ ] meep-nx permissions 中已定義 `useV2` 和 `permission` 條件
- [ ] meep-lerna enabledList 已加入相同邏輯的權限條件
- [ ] 兩者的權限邏輯一致（不能 nx 開放但 lerna 限制）

**nginx**
- [ ] 確認是否為動態路由（含 [param]）
- [ ] 若是：nginx.conf 已加 location block
- [ ] 若否：確認現有 catch-all 規則已覆蓋此路徑

**Review 失敗處理：**
找出失敗的項目 → 定位對應檔案 → 修正 → 重跑整個 Review Checklist。
同一問題迭代超過 3 次：回報卡點與嘗試過的修法，請 user 介入。

## 完成狀態

| 狀態 | 條件 | 說明 |
|------|------|------|
| `完成` | Review Checklist 全部通過 | 三個專案改動完整，可提交 PR |
| `完成（有疑慮）` | 通過但有待確認事項 | 例如：某語言翻譯文字需 PM 確認；或 nginx 改動需 infra review |
| `卡住` | 有前置資訊未確認 | 明確說明卡在哪一個 HARD-GATE 問題，需要 user 提供答案 |

---

## 整合說明

**由誰呼叫：** 任何需要在 meepshop 後台新增頁面的開發任務

**配合使用：**
- `load-meep-f2e-workspace`（必要）— 執行本 skill 前必須先載入 workspace 結構，才能找到正確的檔案路徑

**後續步驟：** 三專案改動完成後提交 PR

**不需要呼叫：** 此流程執行期間不需要調用其他 skill。
