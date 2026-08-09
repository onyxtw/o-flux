# ONYX Agent 系統控制台 (v2.1.0-zh-tw) 營運維護指南

## 系統簡介

ONYX Agent 是以原生 Node.js 建立的背景任務引擎與審計日誌控制台，提供繁體中文 Dashboard、台灣時區顯示、非同步任務調度與容器化執行環境。

## 系統架構

```text
src/index.js
  ├── SovereignOS              系統完整性驗證
  ├── FluxAgent                非同步任務執行
  ├── TaskDispatcher           FIFO 佇列與重試處理
  ├── AzureCostPlugin          成本監控整合介面
  ├── CopilotSyncLayer         執行內容同步
  ├── AuditLogger              logs/audit.json 持久化審計日誌
  └── DashboardServer          HTTP Dashboard 與 /api/logs API
```

`AzureCostPlugin` 目前提供模擬成本資料，正式環境應替換為已授權的 Azure Cost Management API 整合。

## 快速啟動

### 本機執行

需要 Node.js 20 或更新版本。

```bash
node src/index.js
```

Dashboard 預設位於：

```text
http://localhost:8080
```

### Docker 執行

```bash
docker build -t onyx-agent:v2.1.0-zh-tw .
docker run -d --rm \
  --name onyx-dashboard-tw \
  -p 8081:8080 \
  onyx-agent:v2.1.0-zh-tw
```

容器 Dashboard 位於：

```text
http://localhost:8081
```

檢查容器狀態與日誌：

```bash
docker ps --filter name=onyx-dashboard-tw
docker logs -f onyx-dashboard-tw
```

停止容器：

```bash
docker stop onyx-dashboard-tw
```

## Dashboard 與時區

Dashboard 使用 `lang="zh-TW"`，並依 `Accept-Language` 標頭顯示使用者地區。所有透過 API 新增的事件會保留 ISO 8601 `timestamp`，並額外寫入 `taipeiTimestamp`：

```text
2026-08-09 (TW) 16:58:41
```

Dashboard 每三秒重新載入審計日誌。

## 審計日誌 API

所有 API 回應皆包含 CORS 標頭，支援 `GET`、`POST` 與 `OPTIONS`。

### 讀取日誌

```bash
curl http://localhost:8081/api/logs
```

回應為 JSON 陣列：

```json
[
  {
    "timestamp": "2026-08-09T08:58:41.144Z",
    "taipeiTimestamp": "2026-08-09 (TW) 16:58:41",
    "action": "TASK_EXECUTION",
    "status": "SUCCESS",
    "taskId": "task-888",
    "details": "任務執行完畢"
  }
]
```

### 新增日誌

```bash
curl --request POST http://localhost:8081/api/logs \
  --header "Content-Type: application/json" \
  --data '{
    "action": "TASK_EXECUTION",
    "status": "SUCCESS",
    "taskId": "task-888",
    "details": "任務執行完畢"
  }'
```

成功時回傳 `201 Created`。請求主體必須為 JSON 物件，且最大大小為 64 KiB。

`timestamp` 與 `taipeiTimestamp` 由伺服器產生；用戶端提供的同名欄位會被忽略，以維持稽核時間的一致性。

## 日誌儲存與維護

審計日誌寫入下列檔案：

```text
logs/audit.json
```

該檔案是 JSON 陣列。請勿手動寫入不合法 JSON，否則 Dashboard API 會回傳錯誤。正式環境應設定日誌輪替、備份與適當的檔案權限。

目前 API 對所有來源開放 CORS。將服務公開到網際網路前，請透過反向代理或網路層加入身份驗證與來源限制。

## 繁體中文日誌對照字典

| 原始值 | Dashboard 顯示 |
| --- | --- |
| `ONLINE` | 在線運行中 |
| `COMPLETED` | 已完成 |
| `SUCCESS` | 執行成功 |
| `FAILED` | 執行失敗 |
| `PENDING` | 處理中 |
| `OPERATIONAL` | 正常運行中 |
| `MASTER_RELEASE_DEPLOYMENT` | 主版本發布部署 |
| `FINAL_SYSTEM_DEPLOYMENT` | 最終系統部署 |
| `TASK_EXECUTION` | Agent 任務執行 |
| `LANG_CHECK` | 語系自動檢測 |
| `SYNC_CLOUD_PUSH` | 雲端同步推播 |
| `TEST_AGENT_TASK` | 測試任務發送 |

Dashboard 同時支援舊有的 `type` 欄位與 API 事件使用的 `action` 欄位。

## 例行維護檢查

```bash
# 驗證 Dashboard API
curl --fail http://localhost:8081/api/logs

# 重建映像檔
docker build -t onyx-agent:v2.1.0-zh-tw .

# 重新啟動容器
docker stop onyx-dashboard-tw
docker run -d --rm --name onyx-dashboard-tw -p 8081:8080 onyx-agent:v2.1.0-zh-tw
```
