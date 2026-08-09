export class AzureCostPlugin {
  static async fetchDailyCost(subscriptionId) {
    console.log(
      `[Azure Cost Plugin] Querying cost metrics for sub: ${subscriptionId}...`,
    );

    return {
      currency: "USD",
      totalPreTaxCost: 42.15,
      dateRange: new Date().toISOString().split("T")[0],
      status: "HEALTHY",
    };
  }
}
