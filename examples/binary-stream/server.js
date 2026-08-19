// Simple relay server that accepts producer and forwards to clients
const WebSocket = require("ws");
const server = new WebSocket.Server({ port: 4000 });

const clients = new Set();

server.on("connection", (ws) => {
  ws.on("message", (msg) => {
    for (const c of clients) {
      if (c !== ws && c.readyState === WebSocket.OPEN) {
        c.send(msg);
      }
    }
  });

  ws.on("close", () => clients.delete(ws));
  clients.add(ws);
});

console.log("Binary stream relay server running on ws://localhost:4000");
