// src/services/mqttClient.js
import mqtt from "mqtt";

const options = {
  username: "admin",
  password: "REDACTED",
  protocol: "wss",
};

const client = mqtt.connect(
  "REDACTED",
  options
);

client.on("connect", () => {
  console.log("Connected to HiveMQ Cloud!");
});

client.on("error", (err) => {
  console.error("MQTT Connection error:", err);
});

export default client;
