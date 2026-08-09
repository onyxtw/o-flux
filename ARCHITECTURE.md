# 🏗️ ONYX Agent 系統總體架構與 Runtime / DevOps 技術圖譜

本文件載明 ONYX Agent 結合 **Runtime 執行階段**、**Azure Bicep IaC 雲端架構**、**OIDC CI/CD 自動化** 與 **Dual-Licensing 商業模式** 之完整實踐。

- **Runtime**: Node.js V8 Engine, OCI Docker (`onyx-agent:v2.1.0-zh-tw`), `zh-TW` 語系與台灣時區支援。
- **IaC**: Azure Bicep (Subscription & Resource Group 解耦架構, SystemAssigned Managed Identity, TLS 1.2)。
- **DevOps**: GitHub Actions + OIDC 零信任無密碼驗證。
- **Dual-Licensing**: 社群版 (MIT) + 企業版 (Commercial)。
