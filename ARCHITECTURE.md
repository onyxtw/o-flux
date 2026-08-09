# 🏗️ ONYX Agent 系統總體架構與 Runtime / DevOps 技術設計圖譜

本文件載明 ONYX Agent 結合 **Runtime 執行階段**、**Azure Bicep IaC 雲端架構**、**OIDC CI/CD 自動化** 與 **Dual-Licensing 商業模式** 之完整實踐。

---

## 1. 系統四層架構細節

### 🟢 A. Runtime (執行階段)
- **Engine**: Node.js V8 Engine (非阻塞 I/O / 輕量 GC 機制)。
- **Container**: OCI 標準 Docker Image (`onyx-agent:v2.1.0-zh-tw`)，支援 `runc` 與 `containerd`。
- **Locale**: 原生 `zh-TW` 宣告，時間格式統一為 `YYYY-MM-DD (TW) HH:mm:ss`。

### 🔵 B. Infrastructure as Code (IaC)
- **Subscription Scope (`infra/main.bicep`)**: 自動建置 Resource Group (`rg-azure-cost-demo`)。
- **Resource Group Scope (`infra/modules/resources.bicep`)**:
  - `Storage Account`: Standard_LRS, TLS 1.2 強制加密。
  - `Log Analytics Workspace`: PerGB2018 SKU, 30 天 retention。
  - `App Service Plan`: Y1 Dynamic Consumption Plan。
  - `Function App`: 啟用 SystemAssigned Managed Identity。

### 🟡 C. DevOps & Security (CI/CD)
- **Pipeline**: GitHub Actions (`.github/workflows/deploy.yml`)。
- **Security**: OIDC (OpenID Connect) 無密碼驗證，徹底移除 Client Secret 過期風險。

### 🔴 D. Commercial Dual-Licensing
- **Community Edition (MIT)**: 完全免費且開源，提供基礎審計日誌與 CSV/JSON 匯出。
- **Enterprise Edition (Paid)**: 支援 RBAC、SSO、雲端 DB 直連備份與專屬 SLA 支持。

---

## 2. API 契約與範例
- **POST /api/logs**
```json
{
  "action": "SYNC_CLOUD_PUSH",
  "status": "COMPLETED",
  "taskId": "task-2026-final",
  "details": "雲端與資料庫雙向同步成功"
}

