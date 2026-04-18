const express = require("express");
const WebSocket = require("ws");
const path = require("path");

const app = express();
app.use(express.json());

/* serve dashboard */
app.use(express.static("public"));

const server = app.listen(process.env.PORT || 3000, () => {
  console.log("Server running...");
});

const wss = new WebSocket.Server({ server });

let clients = [];

/* WebSocket connections */
wss.on("connection", (ws) => {
  clients.push(ws);

  ws.on("close", () => {
    clients = clients.filter(c => c !== ws);
  });
});

/* ESP32 sends data here */
app.post("/data", (req, res) => {
  const data = req.body;

  console.log("ESP32:", data);

  clients.forEach(ws => {
    if (ws.readyState === 1) {
      ws.send(JSON.stringify(data));
    }
  });

  res.send("OK");
});