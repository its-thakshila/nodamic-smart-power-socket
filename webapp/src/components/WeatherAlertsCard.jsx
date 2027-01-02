// src/components/WeatherAlertsCard.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import { db } from "../services/firebase";
import { ref, onValue, set } from "firebase/database";
import {
  searchLocations,
  fetchAlertsByLatLon,
  filterPowerCritical,
  summarizeAlertsOneLine,
} from "../services/weather";

import warnIcon from "../assets/weather-warn-icon.svg";
import safeIcon from "../assets/weather-safe-icon.svg";

export default function WeatherAlertsCard({ user, device }) {
  const deviceId = device?.id;
  const basePath = user?.uid && deviceId ? `users/${user.uid}/devices/${deviceId}` : null;
  const docPath = basePath ? `${basePath}/weather` : null;

  const [enabled, setEnabled] = useState(false);
  const [loc, setLoc] = useState(null);

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [picked, setPicked] = useState(null); // suggestion chosen for the current query

  const [summary, setSummary] = useState("No critical weather alerts");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [fetching, setFetching] = useState(false);

  const [searchNote, setSearchNote] = useState(""); // shown when there is nothing to pick
  const [listOpen, setListOpen] = useState(false);
  const searchRef = useRef(null);
  const listRef = useRef(null);

  const pollTimer = useRef(null);
  const debounceTimer = useRef(null);

  const hasCoord = useMemo(
    () => loc && typeof loc.lat === "number" && typeof loc.lon === "number",
    [loc]
  );

  const showList = enabled && listOpen && (suggestions.length > 0 || searchNote !== "");

  // Scroll the list clear of the phone keyboard and the bottom of the screen
  useEffect(() => {
    if (!showList) return;
    const page = searchRef.current.closest(".devices-container");
    const view = window.visualViewport;
    const reveal = () => {
      const visibleBottom = view ? view.offsetTop + view.height : window.innerHeight;
      const hidden = listRef.current.getBoundingClientRect().bottom + 12 - visibleBottom;
      const room =
        searchRef.current.getBoundingClientRect().top - page.getBoundingClientRect().top - 12;
      const distance = Math.min(hidden, room);
      if (distance <= 0) return;

      // Near the end of the page there may be too little left to scroll: add space for now
      const missing = distance - (page.scrollHeight - page.clientHeight - page.scrollTop);
      if (missing > 0) {
        const padding = parseFloat(getComputedStyle(page).paddingBottom);
        page.style.paddingBottom = `${Math.ceil(padding + missing)}px`;
      }
      page.scrollBy({ top: distance, behavior: "instant" });
    };
    reveal();
    view?.addEventListener("resize", reveal); // the keyboard opened
    return () => view?.removeEventListener("resize", reveal);
  }, [showList, suggestions]);

  // Close the list when tapping elsewhere or pressing Escape
  useEffect(() => {
    if (!showList) return;
    const page = searchRef.current.closest(".devices-container");
    const onPointerDown = (e) => {
      if (!searchRef.current?.contains(e.target)) setListOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setListOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      page.style.paddingBottom = ""; // remove the extra space
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [showList]);

  // subscribe to /weather
  useEffect(() => {
    if (!docPath) return;
    const off = onValue(ref(db, docPath), (snap) => {
      const v = snap.val() || {};
      setEnabled(!!v.enabled);
      setLoc(v.location || null);
    });
    return () => off();
  }, [docPath]);

  // debounced search
  useEffect(() => {
    if (picked || !query.trim()) {
      setSuggestions([]);
      setSearchNote("");
      return;
    }
    let cancelled = false;
    clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(async () => {
      try {
        const hits = await searchLocations(query.trim());
        if (cancelled) return;
        setSearchNote(hits?.length ? "" : "No places found");
        setSuggestions(
          (hits || []).slice(0, 8).map((h) => ({
            name: h.name,
            region: h.region,
            country: h.country,
            lat: h.lat,
            lon: h.lon,
          }))
        );
      } catch (err) {
        console.error("Location search:", err);
        if (cancelled) return;
        setSuggestions([]);
        setSearchNote("Couldn't search. Check your connection and try again.");
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(debounceTimer.current);
    };
  }, [query, picked]);

  const pickSuggestion = (s) => {
    const text = `${s.name}${s.region ? ", " + s.region : ""}${s.country ? ", " + s.country : ""}`;
    setQuery(text);
    setSuggestions([]);
    setListOpen(false);
    setPicked(s);
  };

  const handleQueryChange = (e) => {
    setQuery(e.target.value);
    setPicked(null);
    setListOpen(true);
  };

  const resolveQueryToCoord = async () => {
    if (picked) return picked;
    if (!query.trim()) return loc;
    const hits = await searchLocations(query.trim());
    const s = (hits || [])[0];
    if (!s) return null;
    return {
      name: s.name,
      region: s.region,
      country: s.country,
      lat: s.lat,
      lon: s.lon,
    };
  };

  const showSearchNote = (note) => {
    setSuggestions([]);
    setSearchNote(note);
    setListOpen(true);
  };

  const persistLocation = async () => {
    if (!docPath || (!query.trim() && !loc)) return;
    setListOpen(false);
    try {
      const chosen = await resolveQueryToCoord();
      if (!chosen) {
        showSearchNote("No places found");
        return;
      }
      await set(ref(db, docPath), { enabled, location: chosen });
    } catch (err) {
      console.error("Could not save the location:", err);
      showSearchNote("Couldn't save the location. Please try again.");
    }
  };

  const toggleEnabled = async () => {
    if (!docPath) return;
    const newVal = !enabled;
    setEnabled(newVal);
    await set(ref(db, docPath), {
      enabled: newVal,
      location: newVal ? loc || null : null,
    });

    if (!newVal) {
      // reset UI when disabling
      setQuery("");
      setPicked(null);
      setSuggestions([]);
      setSummary("No critical weather alerts");
      setLastUpdated(null);
    }
  };

  const fetchAndSummarize = async (locationObj = loc) => {
    if (!locationObj) return;
    setFetching(true);
    try {
      const { alerts } = await fetchAlertsByLatLon(locationObj.lat, locationObj.lon);
      const critical = filterPowerCritical(alerts);
      setSummary(summarizeAlertsOneLine(critical));
      setLastUpdated(Date.now());
    } catch (err) {
      console.error("Weather alerts:", err);
      setSummary("Unable to fetch weather alerts");
    } finally {
      setFetching(false);
    }
  };

  // auto-fetch on mount / toggle / location change
  useEffect(() => {
    if (enabled && hasCoord) {
      fetchAndSummarize(loc);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, hasCoord, loc?.lat, loc?.lon]);

  // poll every 5 minutes
  useEffect(() => {
    clearInterval(pollTimer.current);
    if (enabled && hasCoord) {
      pollTimer.current = setInterval(() => fetchAndSummarize(loc), 5 * 60 * 1000);
    }
    return () => clearInterval(pollTimer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, hasCoord, deviceId, loc?.lat, loc?.lon]);

  // last updated label (live)
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60 * 1000);
    return () => clearInterval(t);
  }, []);
  const lastUpdatedText = useMemo(() => {
    if (!lastUpdated) return "Never updated";
    const mins = Math.max(0, Math.floor((now - lastUpdated) / 60000));
    if (mins === 0) return "Last updated just now";
    if (mins === 1) return "Last updated 1 min ago";
    return `Last updated ${mins} mins ago`;
  }, [lastUpdated, now]);

  // derive chip text by state so it always shows the right prompt
  const chipText = useMemo(() => {
    if (!enabled) return "Please activate weather alerts";
    if (!hasCoord) return "Please select your device location";
    return fetching ? "Fetching latest alerts…" : summary;
  }, [enabled, hasCoord, fetching, summary]);

  const chipClass = useMemo(() => {
    // neutral/ok style for prompts and "No critical..." ; warn when an actual risk summary is shown
    if (
      chipText === "Please activate weather alerts" ||
      chipText === "Please select your device location" ||
      chipText === "No critical weather alerts" ||
      chipText === "Fetching latest alerts…"
    ) {
      return "ok";
    }
    return "warn";
  }, [chipText]);

  return (
    <div className="card weather-card">
      <div className="card-title-row big-toggle">
        <button
          type="button"
          role="switch"
          aria-label="Weather alerts"
          aria-checked={enabled}
          className={`toggle-switch ${enabled ? "right" : "left"}`}
          onClick={toggleEnabled}
        >
          <span className="knob" />
        </button>
        <div className="card-title">Weather Alerts</div>
      </div>

      {/* Device Location */}
      <div className="field column location-field">
        <div className="location-row">
          <div className="field-label">Location</div>
          <div className="location-search" ref={searchRef}>
            <input
              aria-label="Device location"
              autoComplete="off"
              onFocus={() => setListOpen(true)}
              className="text-input"
              placeholder={
                loc
                  ? `${loc.name}${loc.region ? ", " + loc.region : ""}${loc.country ? ", " + loc.country : ""}`
                  : "Search city / place"
              }
              value={query}
              onChange={handleQueryChange}
              disabled={!enabled}
            />
            {showList && (
              <div className="suggestion-list" ref={listRef}>
                {searchNote ? (
                  <div className="suggestion-note" role="status">
                    {searchNote}
                  </div>
                ) : (
                  suggestions.map((s, i) => (
                    <button
                      key={`${s.name}-${s.lat}-${s.lon}-${i}`}
                      className="suggestion-item"
                      type="button"
                      onClick={() => pickSuggestion(s)}
                    >
                      {[s.name, s.region, s.country].filter(Boolean).join(", ")}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
          <button
            className="pill-toggle"
            type="button"
            onClick={persistLocation}
            disabled={!enabled}
          >
            SET
          </button>
        </div>
      </div>

      {/* Alert summary */}
      <div className="field column">
        <div className={`alert-chip ${chipClass}`}>
          <img
            src={(!enabled || chipClass === "warn") ? warnIcon : safeIcon}
            alt=""
            className="alert-chip-icon"
          />
          <div>
            {chipText}
            <div className="updated-text">{lastUpdatedText}</div>
          </div>

        </div>

      </div>
    </div>
  );
}
