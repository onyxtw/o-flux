import { AuditLogger } from "./audit/logger.js";
import { FluxAgent } from "./flux/agent.js";
import { CopilotSyncLayer } from "./copilot/sync.js";
import { TaskDispatcher } from "./flux/dispatcher.js";
import { AzureCostPlugin } from "./plugins/azureCost.js";
import { DashboardServer } from "./server.js";
import { SovereignOS } from "./sovereign/index.js";

async function main() {
  console.log("[ONYX AGENTS] Initializing Full Master Release with Web UI...");

  await SovereignOS.buildModule();

  const agent = new FluxAgent("Alpha-Flux-Enterprise");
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

  const costData = await AzureCostPlugin.fetchDailyCost("sub-onyx-001");
  console.log("[Azure Cost Plugin] Result:", costData);

  await CopilotSyncLayer.syncContext({
    agent: agent.name,
    status: "Active",
    azureCostStatus: costData.status,
  });
  await AuditLogger.record({
    type: "MASTER_RELEASE_DEPLOYMENT",
    status: "SUCCESS",
    version: "2.1.0-dashboard",
  });

  DashboardServer.start(8080);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
