// src/components/DeviceInfoCard.jsx
import { useEffect, useState } from "react";
import { onValue, ref } from "firebase/database";
import { db } from "../services/firebase";
import { publishNow, subscribeTopic } from "../services/mqttClient";
import deviceInfoIcon from "../assets/info-icon.svg";

const POWER_TEXT = { HAS: "HAS POWER", NO: "NO POWER" };

/**
 * Props:
 * - user: Firebase auth user
 * - device: { id, name }
 * - online: boolean
 * - relayState: "ON" | "OFF" | null
 */
function DeviceInfoCard({ user, device, online, relayState }) {
  const deviceId = device.id;
  const [name, setName] = useState(device.name || deviceId);
  const [powerState, setPowerState] = useState(null); // "HAS POWER" | "NO POWER" | null

  useEffect(
    () =>
      onValue(
        ref(db, `users/${user.uid}/devices/${deviceId}/name`),
        (snap) => setName(snap.val() || deviceId),
        (err) => console.error("Could not load the device name:", err)
      ),
    [user.uid, deviceId]
  );

  // `{deviceId}/power/status` is "HAS" or "NO"
  useEffect(() => {
    const unsubscribe = subscribeTopic(`${deviceId}/power/status`, (text) =>
      setPowerState(POWER_TEXT[text.toUpperCase()] ?? null)
    );
    publishNow(`${deviceId}/power/get`, "STATUS");
    return unsubscribe;
  }, [deviceId]);

  const bothKnown = relayState !== null && powerState !== null;
  const isGood = relayState === "ON" && powerState === POWER_TEXT.HAS;
  const badgeClass = bothKnown ? (isGood ? "ok" : "err") : "muted";

  return (
    <div className="card info-card">
      <div className="card-title">
        <img src={deviceInfoIcon} alt="" />
        Device Information
      </div>

      <div className="kv">
        <div className="kv-key">Device Name</div>
        <div className="kv-val">{name}</div>
      </div>

      <div className="kv">
        <div className="kv-key">Device ID</div>
        <div className="kv-val">{deviceId}</div>
      </div>

      <div className="kv">
        <div className="kv-key">Device Status</div>
        <div className={`badge ${online ? "ok" : "err"}`}>{online ? "Online" : "Offline"}</div>
      </div>

      <div className="kv">
        <div className="kv-key">Socket Status</div>
        <div className={`badge ${badgeClass}`}>
          {bothKnown ? `${relayState} | ${powerState}` : "Loading…"}
        </div>
      </div>
    </div>
  );
}

export default DeviceInfoCard;
