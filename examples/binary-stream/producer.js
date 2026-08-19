// Node.js producer: send MessagePack binary frames via WebSocket
// Usage: node producer.js
const WebSocket = require("ws");
const msgpack = require("@msgpack/msgpack");

const wssUrl = "ws://localhost:4000/stream";
const ws = new WebSocket(wssUrl);

function makeFrame(id, count = 100) {
  const header = {
    id,
    ts: Date.now(),
    schema_v: "1.0",
    payload_type: "positions_f32"
  };

  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3 + 0] = (Math.random() - 0.5) * 10;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
  }

  const packet = {
    header,
    payload: Buffer.from(positions.buffer)
  };
  return msgpack.encode(packet);
}

ws.on("open", () => {
  console.log("Producer connected to", wssUrl);
  let frameId = 0;
  setInterval(() => {
    const buf = makeFrame(`frame-${frameId++}`, 1000);
    ws.send(buf);
  }, 100); // 10 Hz
});

ws.on("error", (err) => console.error("WS error:", err));
