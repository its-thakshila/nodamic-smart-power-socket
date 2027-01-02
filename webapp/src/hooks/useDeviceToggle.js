// src/hooks/useDeviceToggle.js
import { useCallback, useEffect, useRef, useState } from "react";
import { publishNow, subscribeTopic } from "../services/mqttClient";

const RESPONSE_TIMEOUT_MS = 10_000;

/**
 * ON/OFF control for one device feature, e.g. "relay" or "algorithm".
 * state is "ON", "OFF" or null while unknown.
 */
export default function useDeviceToggle(deviceId, feature) {
  const [state, setState] = useState(null);
  const [pending, setPending] = useState(false);
  const timeoutRef = useRef(null);

  const clearPending = useCallback(() => {
    clearTimeout(timeoutRef.current);
    setPending(false);
  }, []);

  useEffect(() => {
    if (!deviceId) return;
    const unsubscribe = subscribeTopic(`${deviceId}/${feature}/status`, (text) => {
      setState(text.toUpperCase());
      clearPending();
    });
    publishNow(`${deviceId}/${feature}/get`, "STATUS");
    return () => {
      unsubscribe();
      clearTimeout(timeoutRef.current);
    };
  }, [deviceId, feature, clearPending]);

  const toggle = () => {
    if (pending || state === null) return;
    if (!publishNow(`${deviceId}/${feature}/set`, state === "ON" ? "OFF" : "ON")) return;
    setPending(true);
    timeoutRef.current = setTimeout(() => setPending(false), RESPONSE_TIMEOUT_MS);
  };

  /** Ask the device for its current state again */
  const refresh = () => {
    clearPending();
    if (publishNow(`${deviceId}/${feature}/get`, "STATUS")) setState(null);
  };

  return { state, pending, toggle, refresh };
}
