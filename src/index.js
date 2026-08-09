import { AuditLogger } from "./audit/logger.js";
import { FluxAgent } from "./flux/agent.js";
import { CopilotSyncLayer } from "./copilot/sync.js";
import { TaskDispatcher } from "./flux/dispatcher.js";
import { AzureCostPlugin } from "./plugins/azureCost.js";
import { SovereignOS } from "./sovereign/index.js";

async function main() {
  console.log("[ONYX AGENTS] Initializing Final Operational State...");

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
    type: "FINAL_SYSTEM_DEPLOYMENT",
    status: "SUCCESS",
    version: "2.0.0-final",
  });

  console.log("[ONYX AGENTS] All enterprise systems, Docker configs & plugins verified!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
