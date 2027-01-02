// src/components/ManualScheduleCard.jsx
import { useEffect, useRef, useState } from "react";
import useSchedule from "../hooks/useSchedule";
import { isInsideWindow, previewActivation, sameSchedule, suggestedSchedule } from "../utils/schedule";
import ConfirmDialog from "./ConfirmDialog";
import CustomTimePicker from "./CustomTimePicker";

/**
 * Props:
 * - device
 * - relayState: "ON" | "OFF" | null
 * - relayPending: boolean
 * - onToggleRelay: () => void
 * - onEnterManual: () => void
 */
export default function ManualScheduleCard({
  device,
  relayState,
  relayPending,
  onToggleRelay,
  onEnterManual,
}) {
  const { saved, enabled, inside, applying, apply, disable } = useSchedule(device.id);

  const [isManual, setIsManual] = useState(true);
  const [suggested, setSuggested] = useState(suggestedSchedule);
  const [draft, setDraft] = useState(null); // edits that are not on the socket yet
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");

  // Follow the socket: open Schedule when one is active, Manual when it ends
  const wasEnabledRef = useRef(null);
  useEffect(() => {
    if (enabled) setIsManual(false);
    else if (wasEnabledRef.current) setIsManual(true);
    wasEnabledRef.current = enabled;
  }, [enabled]);

  // Keep the preview text right while the page stays open
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 5_000);
    return () => clearInterval(timer);
  }, []);

  const current = saved ?? suggested;
  const schedule = draft ?? current;
  const hasChanges = !enabled || !sameSchedule(schedule, current);
  const neverRuns = schedule.start === schedule.end;
  const canApply = hasChanges && !neverRuns && !applying && relayState !== null;

  // Edits stay in the app until the user applies them
  const edit = (changes) => {
    setError("");
    setDraft({ ...schedule, ...changes });
  };

  const discard = () => {
    setError("");
    setDraft(null);
  };

  const applySchedule = async () => {
    setConfirming(false);
    setError("");
    if (await apply(schedule)) setDraft(null);
    else setError("Your socket didn't confirm the schedule. Please try again.");
  };

  const handleApply = () => {
    if (previewActivation(schedule, relayState).switchesNow) setConfirming(true);
    else applySchedule();
  };

  const switchMode = () => {
    if (isManual) {
      setSuggested(suggestedSchedule());
      setIsManual(false);
      return;
    }
    if (enabled || applying) {
      if (!disable()) return;
      onEnterManual();
    }
    discard();
    setIsManual(true);
  };

  let scheduleStatus = "Not active";
  if (enabled) scheduleStatus = `Active | ${inside ? "Inside window" : "Outside window"}`;

  return (
    <div className="card manual-card">
      {/* Title row */}
      <div className="card-title-row big-toggle">
        <span className={`title-label ${isManual ? "active" : "muted"}`}>Manual</span>
        <button
          type="button"
          role="switch"
          aria-label="Schedule mode"
          aria-checked={!isManual}
          className={`mode-switch ${isManual ? "left" : "right"}`}
          onClick={switchMode}
        >
          <span className="knob" />
        </button>
        <span className={`title-label ${!isManual ? "active" : "muted"}`}>Schedule</span>
      </div>

      {/* Subtext */}
      {isManual ? (
        <p className="card-subtext">
          Manual Control lets you turn the socket on or off anytime. This overrides schedules while active.
        </p>
      ) : (
        <p className="card-subtext">
          Schedule keeps the socket {schedule.mode} between the selected times
          {schedule.repeat ? " each day" : " once"}.
          <br />
          Status: <strong>{scheduleStatus}</strong>
        </p>
      )}

      {/* Body */}
      <div className="manual-card-body">
        {isManual ? (
          <div className="manual-pane">
            <div className="kv inline">
              <div className="kv-key">Socket</div>
              <div>
                <button
                  onClick={onToggleRelay}
                  disabled={relayPending || relayState === null}
                  className={`btn relay ${relayState === "ON" ? "on" : "off"} ${
                    relayPending ? "pending" : ""
                  }`}
                  type="button"
                >
                  {relayState === null
                    ? "LOADING..."
                    : relayPending
                    ? "PENDING..."
                    : relayState === "ON"
                    ? "TURN OFF"
                    : "TURN ON"}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            <fieldset className="schedule-pane" disabled={applying}>
              <div className="field">
                <label className="field-label">Start Time</label>
                <CustomTimePicker value={schedule.start} onChange={(start) => edit({ start })} />
              </div>
              <div className="field">
                <label className="field-label">End Time</label>
                <CustomTimePicker value={schedule.end} onChange={(end) => edit({ end })} />
              </div>
              <div className="field">
                <label className="field-label">Mode</label>
                <button
                  className={`pill-toggle ${schedule.mode === "OFF" ? "red" : ""}`}
                  type="button"
                  onClick={() => edit({ mode: schedule.mode === "ON" ? "OFF" : "ON" })}
                >
                  {schedule.mode}
                </button>
              </div>
              <div className="field">
                <label className="field-label">Repeat</label>
                <button
                  className={`pill-toggle ${schedule.repeat ? "" : "red"}`}
                  type="button"
                  onClick={() => edit({ repeat: !schedule.repeat })}
                >
                  {schedule.repeat ? "YES" : "NO"}
                </button>
              </div>
            </fieldset>

            {hasChanges && (
              <div className="schedule-apply">
                {error || neverRuns ? (
                  <p className="schedule-note warning" role="alert">
                    {error || "Start and end are the same, so this schedule will never run."}
                  </p>
                ) : (
                  relayState !== null &&
                  !applying && (
                    <p className="schedule-note">
                      {previewActivation(schedule, relayState, now).text}
                    </p>
                  )
                )}
                <div className="action-row">
                  {enabled && (
                    <button
                      type="button"
                      className="action-button secondary"
                      onClick={discard}
                      disabled={applying}
                    >
                      CANCEL
                    </button>
                  )}
                  <button
                    type="button"
                    className="action-button"
                    onClick={handleApply}
                    disabled={!canApply}
                  >
                    {applying ? "SAVING..." : enabled ? "SAVE CHANGES" : "ACTIVATE SCHEDULE"}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {confirming && (
        <ConfirmDialog
          title={`Turn your socket ${schedule.mode} now?`}
          confirmLabel={`TURN ${schedule.mode}`}
          onConfirm={applySchedule}
          onCancel={() => setConfirming(false)}
        >
          {isInsideWindow(schedule, now)
            ? `It's between ${schedule.start} and ${schedule.end}, so this schedule will turn your socket ${schedule.mode} immediately. `
            : ""}
          Make sure that is safe for whatever is plugged in.
        </ConfirmDialog>
      )}
    </div>
  );
}
