// src/App.jsx
import { useCallback, useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth, ensureUserProfile } from "./services/firebase";
import Login from "./components/Login";
import DevicesList from "./components/DevicesList";
import DeviceDashboard from "./components/DeviceDashboard";

const SELECTED_DEVICE_KEY = "selectedDevice";

function loadSelectedDevice() {
  try {
    return JSON.parse(localStorage.getItem(SELECTED_DEVICE_KEY));
  } catch {
    return null;
  }
}

function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState(loadSelectedDevice);
  const [connectionLost, setConnectionLost] = useState(!navigator.onLine);

  useEffect(
    () =>
      onAuthStateChanged(auth, (currentUser) => {
        setUser(currentUser);
        setAuthReady(true);
        if (currentUser) {
          ensureUserProfile(currentUser).catch((err) =>
            console.error("Could not save the user profile:", err)
          );
        } else {
          setSelectedDevice(null);
        }
      }),
    []
  );

  // Keep the open device after a page refresh
  useEffect(() => {
    if (selectedDevice) {
      localStorage.setItem(SELECTED_DEVICE_KEY, JSON.stringify(selectedDevice));
    } else {
      localStorage.removeItem(SELECTED_DEVICE_KEY);
    }
  }, [selectedDevice]);

  // Return to the devices list when the browser goes offline
  useEffect(() => {
    const update = () => {
      setConnectionLost(!navigator.onLine);
      if (!navigator.onLine) setSelectedDevice(null);
    };
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  const handleBack = useCallback(() => setSelectedDevice(null), []);
  const handleLogout = useCallback(async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Logout error:", err);
    }
  }, []);

  // Wait for Firebase to restore the session, so the login page doesn't flash
  if (!authReady) return <div className="app-container login-active" />;

  return (
    <div className={`app-container ${!user ? "login-active" : ""}`}>
      {!user ? (
        <Login />
      ) : selectedDevice ? (
        <DeviceDashboard
          key={selectedDevice.id}
          user={user}
          device={selectedDevice}
          onBack={handleBack}
          onLogout={handleLogout}
        />
      ) : (
        <DevicesList
          user={user}
          onSelectDevice={setSelectedDevice}
          onLogout={handleLogout}
          connectionLost={connectionLost}
        />
      )}
    </div>
  );
}

export default App;
