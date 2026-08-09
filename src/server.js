import fs from "fs/promises";
import http from "http";
import path from "path";

const auditLogPath = path.join(process.cwd(), "logs", "audit.json");

const dashboardHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ONYX AGENTS Control Center</title>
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
    .status-SUCCESS, .status-OPERATIONAL { color: #4ade80; font-weight: bold; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>ONYX AGENTS Control Center</h1>
      <span class="badge">v2.1.0-dashboard</span>
    </div>
    <div class="grid">
      <div class="card"><h3>System Status</h3><div class="value">ONLINE</div></div>
      <div class="card"><h3>Active Agent</h3><div class="value" style="font-size: 1.25rem;">Alpha-Flux-Enterprise</div></div>
      <div class="card"><h3>Audit Events Logged</h3><div class="value" id="logCount">-</div></div>
    </div>
    <h2>Audit Log</h2>
    <table>
      <thead><tr><th>Timestamp</th><th>Event Type</th><th>Task ID</th><th>Status</th></tr></thead>
      <tbody id="auditTable"><tr><td colspan="4" style="text-align:center;">Loading logs...</td></tr></tbody>
    </table>
  </div>
  <script>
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
          const safeStatus = escapeHtml(log.status);
          const statusClass = ["SUCCESS", "OPERATIONAL"].includes(log.status)
            ? "status-" + log.status
            : "";
          return "<tr><td>" + escapeHtml(new Date(log.timestamp).toLocaleString()) +
            "</td><td><b>" + escapeHtml(log.type) + "</b></td><td>" +
            escapeHtml(log.taskId) + "</td><td class=\\"" + statusClass + "\\">" +
            safeStatus + "</td></tr>";
        }).join("");
        document.getElementById("auditTable").innerHTML =
          rows || "<tr><td colspan=\\"4\\" style=\\"text-align:center;\\">No audit events.</td></tr>";
      } catch (error) {
        console.error(error);
        document.getElementById("auditTable").innerHTML =
          "<tr><td colspan=\\"4\\" style=\\"text-align:center;\\">Unable to load audit logs.</td></tr>";
      }
    }

    loadLogs();
    setInterval(loadLogs, 3000);
  </script>
</body>
</html>`;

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

      if (request.method !== "GET") {
        this.respond(response, 405, "text/plain; charset=utf-8", "Method Not Allowed");
        return;
      }

      if (pathname === "/" || pathname === "/index.html") {
        this.respond(response, 200, "text/html; charset=utf-8", dashboardHtml);
        return;
      }

      if (pathname === "/api/logs") {
        const logs = await this.readAuditLogs();
        this.respond(response, 200, "application/json; charset=utf-8", JSON.stringify(logs));
        return;
      }

      this.respond(response, 404, "text/plain; charset=utf-8", "Not Found");
    } catch (error) {
      console.error("[ONYX Dashboard] Request failed:", error);
      this.respond(
        response,
        500,
        "application/json; charset=utf-8",
        JSON.stringify({ error: "Unable to load dashboard data." }),
      );
    }
  }

  static async readAuditLogs() {
    try {
      const data = await fs.readFile(auditLogPath, "utf8");
      const logs = JSON.parse(data);

      if (!Array.isArray(logs)) {
        throw new TypeError("Audit log must contain a JSON array.");
      }

      return logs;
    } catch (error) {
      if (error.code === "ENOENT") {
        return [];
      }

      throw error;
    }
  }

  static respond(response, statusCode, contentType, body) {
    response.writeHead(statusCode, {
      "Cache-Control": "no-store",
      "Content-Type": contentType,
    });
    response.end(body);
  }
}
