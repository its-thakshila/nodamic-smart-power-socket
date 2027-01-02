// src/components/DevicesList.jsx
import { useEffect, useState } from "react";
import { onValue, ref } from "firebase/database";
import { db } from "../services/firebase";
import useDevicePresence from "../hooks/useDevicePresence";
import useServerUnreachable from "../hooks/useServerUnreachable";
import AppLayout from "./AppLayout";
import DeviceCard from "./DeviceCard";

function DevicesList({ user, onSelectDevice, onLogout, connectionLost }) {
  const [devices, setDevices] = useState(null); // null while loading
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(
    () =>
      onValue(
        ref(db, `users/${user.uid}/devices`),
        (snapshot) => {
          setDevices(snapshot.val() || {});
          setLoadFailed(false);
        },
        (err) => {
          console.error("Could not load devices:", err);
          setLoadFailed(true);
        }
      ),
    [user.uid]
  );

  const entries = Object.entries(devices || {});
  const online = useDevicePresence(entries.map(([deviceId]) => deviceId));
  const serverUnreachable = useServerUnreachable();

  let message = null;
  if (connectionLost) message = "Internet Connection Lost";
  else if (loadFailed) message = "Could not load your devices. Please refresh the page.";
  else if (devices === null) message = "Loading your devices...";
  else if (entries.length === 0) message = "No Devices Yet";

  return (
    <AppLayout user={user} onLogout={onLogout}>
      <div className="devices-header">
        <h1 className="devices-title">Your Devices</h1>
      </div>

      <div className="devices-container">
        {serverUnreachable && !message && (
          <p className="server-note" role="status">
            Can't reach the device server, so your devices show as offline. Trying again...
          </p>
        )}
        <div className="devices-grid">
          {message ? (
            <div className="no-devices">{message}</div>
          ) : (
            entries.map(([deviceId, device]) => (
              <DeviceCard
                key={deviceId}
                name={device.name || deviceId}
                online={!!online[deviceId]}
                onOpen={() => onSelectDevice({ id: deviceId, name: device.name || deviceId })}
              />
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
}

export default DevicesList;
