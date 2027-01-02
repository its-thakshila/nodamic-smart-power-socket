// src/hooks/useSchedule.js
import { useCallback, useEffect, useRef, useState } from "react";
import { isConnected } from "../services/mqttClient";
import {
  pubScheduleEnable,
  pubScheduleSet,
  reqScheduleStatus,
  subScheduleStatus,
} from "../services/scheduleMqtt";
import { sameSchedule } from "../utils/schedule";

const RESPONSE_TIMEOUT_MS = 10_000;
const IGNORE_OLD_STATUS_MS = 2_000;

const isTime = (value) => /^\d{2}:\d{2}$/.test(value);

/**
 * The schedule stored on the socket.
 * - saved: the socket's schedule, or null while unknown or never set
 * - enabled: true, false, or null while unknown
 * - apply(schedule): send and activate it. Resolves to true once the socket confirms
 * - disable(): stop the schedule. The socket keeps its current state
 */
export default function useSchedule(deviceId) {
  const [saved, setSaved] = useState(null);
  const [enabled, setEnabled] = useState(null);
  const [inside, setInside] = useState(false);
  const [applying, setApplying] = useState(false);

  const pendingRef = useRef(null); // { schedule, finish } while waiting for the socket
  const disabledAtRef = useRef(0);

  useEffect(() => {
    const unsubscribe = subScheduleStatus(deviceId, (data) => {
      if (!isTime(data.start) || !isTime(data.end)) return;
      const schedule = {
        start: data.start,
        end: data.end,
        repeat: !!data.repeat,
        mode: data.mode === "OFF" ? "OFF" : "ON",
      };

      // While applying, the socket also reports the steps in between: skip those
      if (pendingRef.current) {
        if (!data.enabled || !sameSchedule(schedule, pendingRef.current.schedule)) return;
        pendingRef.current.finish(true);
      } else if (data.enabled && Date.now() - disabledAtRef.current < IGNORE_OLD_STATUS_MS) {
        return;
      }

      const neverSet = schedule.start === "00:00" && schedule.end === "00:00";
      setSaved(neverSet ? null : schedule);
      setEnabled(!!data.enabled);
      setInside(!!data.inside);
    });
    reqScheduleStatus(deviceId);

    return () => {
      unsubscribe();
      pendingRef.current?.finish(false);
    };
  }, [deviceId]);

  const apply = useCallback(
    (schedule) => {
      // Never queue this: sent late, it could switch the socket unexpectedly
      if (!isConnected() || pendingRef.current) return Promise.resolve(false);

      return new Promise((resolve) => {
        const finish = (confirmed) => {
          clearTimeout(timer);
          pendingRef.current = null;
          setApplying(false);
          resolve(confirmed);
        };
        const timer = setTimeout(() => {
          finish(false);
          reqScheduleStatus(deviceId);
        }, RESPONSE_TIMEOUT_MS);
        pendingRef.current = { schedule, finish };
        setApplying(true);

        // Turning it off first makes the socket start from its current state, which is
        // what previewActivation() promises. This alone never switches the socket.
        pubScheduleEnable(deviceId, false);
        pubScheduleSet(deviceId, {
          ...schedule,
          tz_offset_min: -new Date().getTimezoneOffset(), // e.g. 330 for Asia/Colombo
        });
        pubScheduleEnable(deviceId, true);
      });
    },
    [deviceId]
  );

  const disable = useCallback(() => {
    if (!isConnected()) return false;
    pendingRef.current?.finish(false);
    disabledAtRef.current = Date.now();
    setEnabled(false);
    pubScheduleEnable(deviceId, false);
    return true;
  }, [deviceId]);

  return { saved, enabled, inside, applying, apply, disable };
}
