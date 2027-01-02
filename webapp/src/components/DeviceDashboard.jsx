// src/components/DeviceDashboard.jsx
import { useEffect, useRef } from "react";
import useDevicePresence from "../hooks/useDevicePresence";
import useDeviceToggle from "../hooks/useDeviceToggle";
import AppLayout from "./AppLayout";
import DeviceInfoCard from "./DeviceInfoCard";
import ManualScheduleCard from "./ManualScheduleCard";
import AlgorithmControlCard from "./AlgorithmControlCard";
import WeatherAlertsCard from "./WeatherAlertsCard";
import PowerCutLogsCard from "./PowerCutLogsCard";

const BACK_AFTER_LOST_MS = 1_500; // the device was online, then dropped
const BACK_AFTER_OPEN_MS = 10_000; // opened (e.g. page refresh) and never came online

function DeviceDashboard({ user, device, onBack, onLogout }) {
  const online = !!useDevicePresence([device.id])[device.id];
  const wasOnlineRef = useRef(false);

  // Return to the devices list when the device goes offline
  useEffect(() => {
    if (online) {
      wasOnlineRef.current = true;
      return;
    }
    const delay = wasOnlineRef.current ? BACK_AFTER_LOST_MS : BACK_AFTER_OPEN_MS;
    const timer = setTimeout(onBack, delay);
    return () => clearTimeout(timer);
  }, [online, onBack]);

  const relay = useDeviceToggle(device.id, "relay");
  const algorithm = useDeviceToggle(device.id, "algorithm");

  return (
    <AppLayout user={user} onLogout={onLogout}>
      <div className="devices-header">
        <button className="dashboard-back-button" onClick={onBack}>
          Go Back
        </button>
        <h1 className="devices-title">Dashboard</h1>
      </div>

      <div className="devices-container">
        <div className="dashboard-grid">
          <DeviceInfoCard user={user} device={device} online={online} relayState={relay.state} />

          <ManualScheduleCard
            device={device}
            relayState={relay.state}
            relayPending={relay.pending}
            onToggleRelay={relay.toggle}
            onEnterManual={relay.refresh}
          />

          <AlgorithmControlCard
            algorithmState={algorithm.state}
            algorithmPending={algorithm.pending}
            onToggleAlgorithm={algorithm.toggle}
          />

          <WeatherAlertsCard user={user} device={device} />

          <PowerCutLogsCard user={user} device={device} />
        </div>
      </div>
    </AppLayout>
  );
}

export default DeviceDashboard;
