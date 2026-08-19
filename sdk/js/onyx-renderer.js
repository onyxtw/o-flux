// Minimal JS SDK for ONYX_Renderer
const fetch = require("node-fetch");
const WebSocket = require("ws");

const DEFAULT_HTTP = "http://localhost:3000/api/render";
const DEFAULT_WS = "ws://localhost:4000/stream";

class ONYXRendererSDK {
  static async render(cfg, endpoint = DEFAULT_HTTP) {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cfg),
      timeout: 5000
    });
    return res.ok;
  }

  static renderViaWS(cfg, wsUrl = DEFAULT_WS) {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(wsUrl);
      ws.on("open", () => {
        ws.send(JSON.stringify({ control: "render", payload: cfg }));
        ws.close();
        resolve(true);
      });
      ws.on("error", (e) => reject(e));
    });
  }
}

module.exports = ONYXRendererSDK;
