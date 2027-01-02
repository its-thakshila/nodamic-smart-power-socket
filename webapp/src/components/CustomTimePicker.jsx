// src/components/CustomTimePicker.jsx
import { useState, useRef, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { placePopup } from "../utils/popup";

const DROPDOWN_SIZE = { width: 150, height: 200, align: "center" };

// Scrolls only the list. scrollIntoView() would also move the page on phones.
function centerInList(list, index, behavior = "auto") {
  const item = list?.children[index];
  if (!item) return;
  const offset = item.getBoundingClientRect().top - list.getBoundingClientRect().top;
  list.scrollTo({
    top: list.scrollTop + offset - (list.clientHeight - item.offsetHeight) / 2,
    behavior,
  });
}

const CustomTimePicker = ({ value, onChange, className = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedHour, setSelectedHour] = useState("00");
  const [selectedMinute, setSelectedMinute] = useState("00");
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const containerRef = useRef(null);
  const hourListRef = useRef(null);
  const minuteListRef = useRef(null);

  // Options
  const hourOptions = useMemo(
    () => Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0")),
    []
  );
  const minuteOptions = useMemo(
    () => Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0")),
    []
  );

  // Parse the current value (HH:MM format)
  useEffect(() => {
    if (value && /^\d{2}:\d{2}$/.test(value)) {
      const [hour, minute] = value.split(":");
      setSelectedHour(hour);
      setSelectedMinute(minute);
    }
  }, [value]);

  // Calculate dropdown position
  const calculateDropdownPosition = () => {
    if (containerRef.current) {
      setDropdownPosition(placePopup(containerRef.current, DROPDOWN_SIZE));
    }
  };

  // Scroll to selected items when dropdown opens or when selection changes
  useEffect(() => {
    if (!isOpen || !hourListRef.current || !minuteListRef.current) return;

    centerInList(hourListRef.current, hourOptions.indexOf(selectedHour), "smooth");
    centerInList(minuteListRef.current, minuteOptions.indexOf(selectedMinute), "smooth");
  }, [isOpen, selectedHour, selectedMinute, hourOptions, minuteOptions]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        const dropdown = document.querySelector(".time-picker-dropdown");
        if (dropdown && !dropdown.contains(event.target)) {
          setIsOpen(false);
        }
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  // The dropdown does not follow the page, so close it when the page moves
  useEffect(() => {
    if (!isOpen) return;
    const close = (event) => {
      if (event.target?.closest?.(".time-picker-dropdown")) return;
      setIsOpen(false);
    };
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [isOpen]);

  const handleDisplayClick = () => {
    if (!isOpen) calculateDropdownPosition();
    setIsOpen((o) => !o);
  };

  const handleHourSelect = (hour) => {
    setSelectedHour(hour);
    onChange(`${hour}:${selectedMinute}`);
  };

  const handleMinuteSelect = (minute) => {
    setSelectedMinute(minute);
    onChange(`${selectedHour}:${minute}`);
  };

  const dropdownContent = isOpen ? (
    <div
      className="time-picker-dropdown"
      style={{ top: dropdownPosition.top, left: dropdownPosition.left }}
    >
      <div className="time-picker-content">
        <div className="time-picker-column">
          <div className="time-picker-label">Hour</div>
          <div className="time-picker-list" ref={hourListRef}>
            {hourOptions.map((hour) => (
              <button
                key={hour}
                className={`time-picker-item ${
                  hour === selectedHour ? "selected" : ""
                }`}
                onClick={() => handleHourSelect(hour)}
              >
                {hour}
              </button>
            ))}
          </div>
        </div>

        <div className="time-picker-column">
          <div className="time-picker-label">Min</div>
          <div className="time-picker-list" ref={minuteListRef}>
            {minuteOptions.map((minute) => (
              <button
                key={minute}
                className={`time-picker-item ${
                  minute === selectedMinute ? "selected" : ""
                }`}
                onClick={() => handleMinuteSelect(minute)}
              >
                {minute}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      <div className={`custom-time-picker ${className}`} ref={containerRef}>
        <div
          className={`time-picker-display ${isOpen ? "open" : ""}`}
          onClick={handleDisplayClick}
        >
          {value || "00:00"}
        </div>
      </div>

      {dropdownContent && createPortal(dropdownContent, document.body)}
    </>
  );
};

export default CustomTimePicker;
