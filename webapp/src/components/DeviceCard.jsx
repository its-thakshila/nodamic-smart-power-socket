// src/components/DeviceCard.jsx
import checkIcon from "../assets/check-icon.svg";
import crossIcon from "../assets/cross-icon.svg";

function DeviceCard({ name, online, onOpen }) {
  const status = online ? "Online" : "Offline";
  const statusClass = online ? "online" : "offline";

  const open = () => {
    if (online) onOpen();
  };

  return (
    <div
      className={`device-card ${statusClass}`}
      role="button"
      tabIndex={online ? 0 : -1}
      aria-disabled={!online}
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      }}
    >
      <div className={`device-status-icon ${statusClass}`}>
        <img src={online ? checkIcon : crossIcon} alt="" className="status-icon" />
      </div>
      <div className="device-info">
        <div className="device-name">{name}</div>
        <div className="device-status">{status}</div>
      </div>
    </div>
  );
}

export default DeviceCard;
