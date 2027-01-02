// src/hooks/useDevicePresence.js
import { useEffect, useRef, useState } from "react";
import { subscribeTopic } from "../services/mqttClient";

// The firmware sends a heartbeat every 2 s. Allow two missed beats plus a little slack.
const OFFLINE_AFTER_MS = 5_000;

/**
 * Track which devices are online. Returns { [deviceId]: boolean }.
 *
 * Live heartbeats are timed by when they arrive, so a wrong clock on the phone or
 * computer does not make a device look offline.
 */
export default function useDevicePresence(deviceIds) {
  const idsKey = JSON.stringify([...deviceIds].sort());
  const lastAliveRef = useRef({});
  const [online, setOnline] = useState({});

  useEffect(() => {
    const ids = JSON.parse(idsKey);
    lastAliveRef.current = {};

    const update = () => {
      const now = Date.now();
      setOnline((prev) => {
        const next = {};
        ids.forEach((id) => {
          const seen = lastAliveRef.current[id];
          next[id] = seen !== undefined && now - seen <= OFFLINE_AFTER_MS;
        });
        const same =
          Object.keys(prev).length === ids.length && ids.every((id) => prev[id] === next[id]);
        return same ? prev : next;
      });
    };

    const unsubscribes = ids.flatMap((id) => [
      subscribeTopic(`${id}/lastSeen`, (text, packet) => {
        const now = Date.now();
        if (packet.retain) {
          // Stored by the broker, so it may be old: trust the device's own timestamp
          const ts = Number.parseInt(text, 10);
          if (ts <= now) lastAliveRef.current[id] = Math.max(ts, lastAliveRef.current[id] ?? 0);
        } else {
          lastAliveRef.current[id] = now;
        }
        update();
      }),
      subscribeTopic(`${id}/presence`, (text) => {
        if (text.toLowerCase() === "offline") {
          delete lastAliveRef.current[id];
          update();
        }
      }),
    ]);

    update();
    const timer = setInterval(update, 1000);
    return () => {
      clearInterval(timer);
      unsubscribes.forEach((unsubscribe) => unsubscribe());
    };
  }, [idsKey]);

  return online;
}
