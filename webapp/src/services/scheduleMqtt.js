// src/services/scheduleMqtt.js
import client, { publishNow, subscribeTopic } from "./mqttClient";

/** Publish full/partial schedule config (retained). Do NOT include "enabled". */
export function pubScheduleSet(deviceId, cfg) {
  if (!deviceId) return;
  client.publish(`${deviceId}/schedule/set`, JSON.stringify(cfg), { qos: 1, retain: true });
}

/** Enable/disable schedule mode (retained) */
export function pubScheduleEnable(deviceId, on) {
  if (!deviceId) return;
  client.publish(`${deviceId}/schedule/enable`, on ? "ON" : "OFF", { qos: 1, retain: true });
}

/** Ask device to publish its current schedule/status (not retained) */
export function reqScheduleStatus(deviceId) {
  if (!deviceId) return;
  publishNow(`${deviceId}/schedule/get`, "STATUS");
}

/** Subscribe to device schedule/status (retained). Returns an unsubscribe fn. */
export function subScheduleStatus(deviceId, handler) {
  if (!deviceId) return () => {};
  return subscribeTopic(`${deviceId}/schedule/status`, (text) => {
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      console.warn("Bad /schedule/status JSON:", e);
      return;
    }
    handler?.(data);
  });
}
