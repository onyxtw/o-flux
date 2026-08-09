export class CopilotSyncLayer {
  static async syncContext(state) {
    console.log("[Copilot Sync] Syncing state to Copilot Layer...", state);
    return { synced: true, timestamp: new Date().toISOString() };
  }
}
