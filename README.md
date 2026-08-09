# ⚡ ONYX AGENTS (o-flux)

> 企業級 Sovereign OS 整合、非同步 Agent 任務調度、審計日誌與 Web 控制台系統。

---

## 🌟 核心特色

* 🏛️ **Sovereign OS Integration**：系統底層與權限完整性驗證機制。
* ⚡ **Flux Async Task Engine**：支援 FIFO 佇列、非同步 Workload 處理與自動重試機制。
* 📝 **Persistent Audit Logging**：所有事件自動寫入 `./logs/audit.json`。
* 📊 **Azure Cost Monitoring Plugin**：提供雲端成本監控整合介面，目前回傳模擬成本資料。
* 🌐 **Web Dashboard Control Center**：輕量級控制台（`http://localhost:8080`），即時觀察系統狀態與 Audit Log。
* 🐳 **Cloud-Native & CI/CD Ready**：提供 Alpine Docker 容器化支援，以及 GitHub Actions 標籤觸發的驗證工作流。

---

## 🚀 快速開始

### 1. 本地直接運行

需要 Node.js 20 或更新版本。

```bash
node src/index.js
```

系統會執行初始化、非同步任務調度、Azure Cost 外掛與審計記錄，然後啟動 Dashboard。

### 2. 開啟 Dashboard

在瀏覽器前往：

```text
http://localhost:8080
```

Audit Log API 可透過下列端點取得：

```text
http://localhost:8080/api/logs
```

### 3. 使用 Docker

```bash
docker build -t onyx-agent:v2.1.0-dashboard .
docker run --rm -p 8080:8080 onyx-agent:v2.1.0-dashboard
```

容器啟動後，同樣可在 `http://localhost:8080` 開啟控制台。

---

## 📝 審計日誌

任務執行和系統部署事件會持久化至：

```text
logs/audit.json
```

Dashboard 每三秒重新讀取 Audit Log，顯示最新任務與系統狀態。

---

## 🔄 CI/CD

`.github/workflows/deploy.yml` 會在推送 `v*` 標籤時執行：

1. 啟動 ONYX Agent 核心驗證與 Audit Log 檢查。
2. 建置 Docker Image。

