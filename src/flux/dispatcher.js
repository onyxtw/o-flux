import { AuditLogger } from "../audit/logger.js";

export class TaskDispatcher {
  constructor(agent) {
    this.agent = agent;
    this.queue = [];
  }

  addTask(task) {
    this.queue.push(task);
    console.log(`[Task Dispatcher] Queued task: ${task.id} (${task.type})`);
  }

  async processAll() {
    console.log(
      `[Task Dispatcher] Starting async processing of ${this.queue.length} tasks...`,
    );
    const results = [];

    while (this.queue.length > 0) {
      const task = this.queue.shift();
      const startTime = Date.now();
      const { result, attempts } = await this.executeWithRetry(task);
      const durationMs = Date.now() - startTime;

      await AuditLogger.record({
        type: "TASK_EXECUTION",
        taskId: task.id,
        taskType: task.type,
        status: result.status,
        durationMs,
        agent: this.agent.name,
        attempts,
      });
      results.push(result);
    }

    return results;
  }

  async executeWithRetry(task) {
    const maxAttempts = task.maxAttempts ?? 3;
    let lastError;

    for (let attempts = 1; attempts <= maxAttempts; attempts += 1) {
      console.log(`[Task Dispatcher] Dispatching task: ${task.id} (attempt ${attempts})`);

      try {
        return { result: await this.agent.executeTask(task), attempts };
      } catch (error) {
        lastError = error;
      }
    }

    await AuditLogger.record({
      type: "TASK_EXECUTION",
      taskId: task.id,
      taskType: task.type,
      status: "FAILED",
      agent: this.agent.name,
      attempts: maxAttempts,
      error: lastError.message,
    });
    throw lastError;
  }
}
