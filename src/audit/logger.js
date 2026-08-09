import fs from "fs/promises";
import path from "path";

export class AuditLogger {
  static logPath = path.join(process.cwd(), "logs", "audit.json");

  static async record(event) {
    const entry = {
      timestamp: new Date().toISOString(),
      ...event,
    };
    const logDirectory = path.dirname(this.logPath);

    await fs.mkdir(logDirectory, { recursive: true });
    const logs = await this.readEntries();

    logs.push(entry);
    await fs.writeFile(this.logPath, JSON.stringify(logs, null, 2));
    console.log(`[Audit Logger] Event recorded: ${event.type ?? "SYSTEM_EVENT"}`);
    return entry;
  }

  static async readEntries() {
    let data;

    try {
      data = await fs.readFile(this.logPath, "utf8");
    } catch (error) {
      if (error.code === "ENOENT") {
        return [];
      }

      throw error;
    }

    const logs = JSON.parse(data);

    if (!Array.isArray(logs)) {
      throw new TypeError("Audit log must contain a JSON array.");
    }

    return logs;
  }
}
