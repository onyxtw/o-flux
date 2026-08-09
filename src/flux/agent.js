export class FluxAgent {
  constructor(name) {
    this.name = name;
  }

  async initialize() {
    console.log(`[Flux Runtime] Agent "${this.name}" initialized.`);
  }

  async executeTask(task) {
    console.log(`[Flux Runtime] Executing async task: ${task.id}...`);
    await new Promise((resolve) => setTimeout(resolve, 100));

    return {
      taskId: task.id,
      status: "SUCCESS",
      payload: task.payload ?? {},
    };
  }
}
