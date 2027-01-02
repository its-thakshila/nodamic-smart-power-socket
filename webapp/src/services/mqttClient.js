// src/services/mqttClient.js
import mqtt from "mqtt";

const client = mqtt.connect(import.meta.env.VITE_MQTT_URL, {
  username: import.meta.env.VITE_MQTT_USERNAME,
  password: import.meta.env.VITE_MQTT_PASSWORD,
  protocol: "wss",
});

client.on("error", (err) => {
  console.error("MQTT connection error:", err);
});

// topic -> Set of handlers, so several components can share one subscription
const handlersByTopic = new Map();

client.on("message", (topic, message, packet) => {
  const handlers = handlersByTopic.get(topic);
  if (!handlers) return;
  const text = message.toString().trim();
  [...handlers].forEach((handler) => handler(text, packet));
});

/**
 * Listen to one topic. The handler receives (text, packet).
 * Returns a function that stops listening.
 */
export function subscribeTopic(topic, handler) {
  let handlers = handlersByTopic.get(topic);
  if (!handlers) {
    handlers = new Set();
    handlersByTopic.set(topic, handlers);
  }
  handlers.add(handler);

  // Subscribing again makes the broker resend the retained value to the new listener
  client.subscribe(topic, { qos: 1 }, (err) => {
    if (err) console.error("Subscribe error:", topic, err);
  });

  return () => {
    handlers.delete(handler);
    if (handlers.size === 0 && handlersByTopic.get(topic) === handlers) {
      handlersByTopic.delete(topic);
      client.unsubscribe(topic);
    }
  };
}

export const isConnected = () => client.connected;

/**
 * Publish only if connected right now. Commands must not be queued, or the
 * socket could switch unexpectedly when the connection returns.
 */
export function publishNow(topic, payload) {
  if (!client.connected) return false;
  client.publish(topic, payload);
  return true;
}

export default client;
