<<<<<<< HEAD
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

=======
# 🚀 ONYX Agent 系統控制台

![Community License](https://img.shields.io/badge/Community-MIT-blue.svg?style=for-the-badge)
![Enterprise License](https://img.shields.io/badge/Enterprise-Commercial-0284c7.svg?style=for-the-badge)
![Locale](https://img.shields.io/badge/Locale-zh--TW%20Standard-4ade80?style=for-the-badge)
![Version](https://img.shields.io/badge/Version-v2.1.0--zh--tw-38bdf8?style=for-the-badge)

ONYX Agent 為企業與個人開發者提供高可用性的 **AI Agent 背景任務引擎與審計日誌控制台**。

---

## ⚖️ 雙重授權模式 (Dual-Licensing)

本專案採用 **Open-Core 雙重授權機制**：

* **🔓 社群版 (Community Edition - MIT)**：完全免費且開源，包含全繁體中文儀表板、台灣時區支援、基礎 API 與 CSV/JSON 匯出功能。詳細請參閱 [LICENSE-COMMUNITY](./LICENSE-COMMUNITY)。
* **💼 企業版 (Enterprise Edition - Paid)**：針對大型團隊與企業，提供權限控管 (RBAC)、SSO 單一登入、雲端 DB 直連備份與 24/7 SLA 專人技術支援。詳細請參閱 [LICENSE-ENTERPRISE](./LICENSE-ENTERPRISE)。

---

## 📖 系統說明與維運指南
詳細部署與 API 規格說明，請參閱繁體中文正式文件：
👉 **[README_ZH_TW.md](./README_ZH_TW.md)**
>>>>>>> 8e2a0b8 (feat: 導入社群版 MIT + 企業版付費之雙重授權架構 (Dual-Licensing))
