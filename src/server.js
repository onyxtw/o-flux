import http from "http";

import { AuditLogger } from "./audit/logger.js";

const MAX_REQUEST_BODY_SIZE = 64 * 1024;
const translations = Object.freeze({
  ONLINE: "在線運行中",
  COMPLETED: "已完成",
  SUCCESS: "執行成功",
  FAILED: "執行失敗",
  PENDING: "處理中",
  OPERATIONAL: "正常運行中",
  MASTER_RELEASE_DEPLOYMENT: "主版本發布部署",
  FINAL_SYSTEM_DEPLOYMENT: "最終系統部署",
  TASK_EXECUTION: "Agent 任務執行",
  LANG_CHECK: "語系自動檢測",
  SYNC_CLOUD_PUSH: "雲端同步推播",
  TEST_AGENT_TASK: "測試任務發送",
});

class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function getTaipeiTimestamp() {
  const now = new Date();
  const date = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Taipei",
  }).format(now);
  const time = new Intl.DateTimeFormat("zh-TW", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: "Asia/Taipei",
  }).format(now);

  return `${date} (TW) ${time}`;
}

function dashboardHtml(isZhTW) {
  const locale = isZhTW ? "台灣／繁體中文 (zh-TW)" : "國際 (International)";

  return `<!DOCTYPE html>
<html lang="zh-TW">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ONYX Agent 控制台</title>
  <style>
    :root { --bg: #0f172a; --card: #1e293b; --accent: #38bdf8; --text: #f8fafc; --muted: #94a3b8; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: var(--bg); color: var(--text); margin: 0; padding: 2rem; }
    .container { max-width: 1000px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #334155; padding-bottom: 1rem; margin-bottom: 2rem; }
    .badge { background: #0284c7; padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.875rem; font-weight: bold; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem; margin-bottom: 2rem; }
    .card, table { background: var(--card); border: 1px solid #334155; border-radius: 8px; }
    .card { padding: 1.5rem; }
    .card h3 { margin-top: 0; color: var(--muted); font-size: 0.875rem; text-transform: uppercase; }
    .value { font-size: 1.875rem; font-weight: bold; color: var(--accent); }
    table { width: 100%; border-collapse: collapse; overflow: hidden; }
    th, td { padding: 1rem; text-align: left; border-bottom: 1px solid #334155; }
    th { background: var(--bg); color: var(--muted); font-size: 0.875rem; }
    .status-success { color: #4ade80; font-weight: bold; }
    .status-failed { color: #f87171; font-weight: bold; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>ONYX Agent 系統控制台</h1>
      <span class="badge">v2.1.0-dashboard</span>
    </div>
    <div class="grid">
      <div class="card"><h3>運行狀態</h3><div class="value" style="color: #4ade80;">正常連線中</div></div>
      <div class="card"><h3>使用者地區</h3><div class="value" style="font-size: 1.25rem;">${locale}</div></div>
      <div class="card"><h3>已記錄審計事件數</h3><div class="value" id="logCount">-</div></div>
    </div>
    <h2>審計日誌</h2>
    <table>
      <thead><tr><th>時間</th><th>事件類型</th><th>任務編號</th><th>狀態</th></tr></thead>
      <tbody id="auditTable"><tr><td colspan="4" style="text-align:center;">載入中...</td></tr></tbody>
    </table>
  </div>
  <script>
    const TRANSLATIONS = ${JSON.stringify(translations)};

    function escapeHtml(value) {
      return String(value ?? "-").replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      })[character]);
    }

    async function loadLogs() {
      try {
        const response = await fetch("/api/logs");
        if (!response.ok) throw new Error("Unable to load audit logs.");

        const logs = await response.json();
        document.getElementById("logCount").innerText = logs.length;
        const rows = logs.slice().reverse().map((log) => {
          const rawStatus = log.status || "SUCCESS";
          const safeStatus = escapeHtml(TRANSLATIONS[rawStatus] || rawStatus);
          const statusClass = ["SUCCESS", "COMPLETED", "OPERATIONAL", "ONLINE"].includes(rawStatus)
            ? "status-success"
            : rawStatus === "FAILED"
              ? "status-failed"
              : "";
          const timestamp = log.taipeiTimestamp ||
            new Date(log.timestamp).toLocaleString("zh-TW", { timeZone: "Asia/Taipei" });
          return "<tr><td>" + escapeHtml(timestamp) + "</td><td><b>" +
            escapeHtml(TRANSLATIONS[log.action || log.type] || log.action || log.type) +
            "</b></td><td>" + escapeHtml(log.taskId || log.task_id) +
            "</td><td class=\\"" + statusClass + "\\">" + safeStatus + "</td></tr>";
        }).join("");
        document.getElementById("auditTable").innerHTML =
          rows || "<tr><td colspan=\\"4\\" style=\\"text-align:center;\\">尚無審計事件。</td></tr>";
      } catch (error) {
        console.error(error);
        document.getElementById("auditTable").innerHTML =
          "<tr><td colspan=\\"4\\" style=\\"text-align:center;\\">讀取日誌失敗。</td></tr>";
      }
    }

    loadLogs();
    setInterval(loadLogs, 3000);
  </script>
</body>
</html>`;
}

export class DashboardServer {
  static start(port = 8080) {
    const server = http.createServer((request, response) => {
      void this.handleRequest(request, response);
    });

    server.listen(port, () => {
      console.log(`[ONYX Dashboard] Control Center live at http://localhost:${port}`);
    });

    return server;
  }

  static async handleRequest(request, response) {
    try {
      const { pathname } = new URL(request.url, "http://localhost");

      if (request.method === "OPTIONS") {
        this.respond(response, 204, "text/plain; charset=utf-8", "");
        return;
      }

      if (pathname === "/api/logs" && request.method === "GET") {
        this.respond(
          response,
          200,
          "application/json; charset=utf-8",
          JSON.stringify(await AuditLogger.readEntries()),
        );
        return;
      }

      if (pathname === "/api/logs" && request.method === "POST") {
        const entry = await this.recordAuditLog(request);
        this.respond(
          response,
          201,
          "application/json; charset=utf-8",
          JSON.stringify({ status: "成功", entry }),
        );
        return;
      }

      if (request.method !== "GET") {
        this.respond(response, 405, "text/plain; charset=utf-8", "Method Not Allowed");
        return;
      }

      if (pathname === "/" || pathname === "/index.html") {
        const acceptedLanguages = request.headers["accept-language"] ?? "";
        const isZhTW = /(?:^|[,;\s])zh(?:-TW)?(?:[,;\s]|$)/i.test(acceptedLanguages);
        this.respond(response, 200, "text/html; charset=utf-8", dashboardHtml(isZhTW));
        return;
      }

      this.respond(response, 404, "text/plain; charset=utf-8", "Not Found");
    } catch (error) {
      const statusCode = error instanceof HttpError ? error.statusCode : 500;
      const message = error instanceof HttpError ? error.message : "無法處理請求";

      if (statusCode === 500) {
        console.error("[ONYX Dashboard] Request failed:", error);
      }

      this.respond(
        response,
        statusCode,
        "application/json; charset=utf-8",
        JSON.stringify({ error: message }),
      );
    }
  }

  static async recordAuditLog(request) {
    const body = await this.readRequestBody(request);
    let payload;

    try {
      payload = JSON.parse(body);
    } catch {
      throw new HttpError(400, "格式錯誤");
    }

    if (payload === null || typeof payload !== "object" || Array.isArray(payload)) {
      throw new HttpError(400, "日誌必須是 JSON 物件");
    }

    const event = { ...payload };
    delete event.timestamp;
    delete event.taipeiTimestamp;

    return AuditLogger.record({
      ...event,
      taipeiTimestamp: getTaipeiTimestamp(),
    });
  }

  static readRequestBody(request) {
    return new Promise((resolve, reject) => {
      let size = 0;
      const chunks = [];

      request.on("data", (chunk) => {
        size += chunk.length;

        if (size > MAX_REQUEST_BODY_SIZE) {
          request.resume();
          reject(new HttpError(413, "請求內容過大"));
          return;
        }

        chunks.push(chunk);
      });
      request.once("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
      request.once("error", reject);
    });
  }

  static respond(response, statusCode, contentType, body) {
    response.writeHead(statusCode, {
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-store",
      "Content-Type": contentType,
    });
    response.end(body);
  }
}
