// src/hooks/useServerUnreachable.js
import { useEffect, useState } from "react";
import mqttClient from "../services/mqttClient";

const GRACE_MS = 6_000;

/** True once the device server (MQTT) has been unreachable for a few seconds. */
export default function useServerUnreachable() {
  const [unreachable, setUnreachable] = useState(false);

  useEffect(() => {
    let timer = null;
    const onDown = () => {
      if (timer === null) timer = setTimeout(() => setUnreachable(true), GRACE_MS);
    };
    const onUp = () => {
      clearTimeout(timer);
      timer = null;
      setUnreachable(false);
    };

    if (!mqttClient.connected) onDown();
    mqttClient.on("connect", onUp);
    mqttClient.on("close", onDown);
    return () => {
      clearTimeout(timer);
      mqttClient.removeListener("connect", onUp);
      mqttClient.removeListener("close", onDown);
    };
  }, []);

  return unreachable;
}
