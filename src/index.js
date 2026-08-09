import { AuditLogger } from "./audit/logger.js";
import { FluxAgent } from "./flux/agent.js";
import { CopilotSyncLayer } from "./copilot/sync.js";
import { TaskDispatcher } from "./flux/dispatcher.js";
import { SovereignOS } from "./sovereign/index.js";

async function main() {
  console.log("[ONYX AGENTS] Initializing Full System...");

  await SovereignOS.buildModule();

  const agent = new FluxAgent("Alpha-Flux-Core");
  await agent.initialize();

  const dispatcher = new TaskDispatcher(agent);
  dispatcher.addTask({
    id: "task-001",
    type: "COST_MONITOR_QUERY",
    payload: { scope: "subscription" },
  });
  dispatcher.addTask({
    id: "task-002",
    type: "DEPLOYMENT_HEALTH_CHECK",
    payload: { env: "production" },
  });

  await dispatcher.processAll();

  await CopilotSyncLayer.syncContext({
    agent: agent.name,
    status: "Active",
    tasksCompleted: 2,
  });
  await AuditLogger.record({ type: "SYSTEM_BOOTSTRAP", status: "OPERATIONAL" });

  console.log("[ONYX AGENTS] All systems & async modules operational.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
