# Architecture

There is no custom backend. The web app and the socket talk through an MQTT broker, and Firebase stores accounts and history.

| Service | Used for |
|---|---|
| MQTT broker | Live control, schedules, status and heartbeat. See [mqtt-topics.md](./mqtt-topics.md) |
| Firebase Authentication | Google login for people, anonymous login for sockets |
| Firebase Realtime Database | Profile, device names, power cut logs, weather location |
| WeatherAPI | Alerts, requested by the web app every 5 minutes while it is open |

## Database

```text
users/{userId}
├─ profile                      displayName, email, createdAt
└─ devices/{deviceId}
   ├─ name                      written by the socket
   ├─ logs/{UTC time}/details   written by the socket, newest 10 kept by the web app
   └─ weather                   enabled, location
```

[`webapp/database.rules.json`](../webapp/database.rules.json) lets people access only their own data. Sockets can only write a name or a log, or delete a device.

## Device identity and setup

The device ID comes from the chip's MAC address, for example `node1-a1b2c3d4e5f6`. It never changes for the same ESP32.

1. A new or reset socket opens the Wi-Fi network `Nodamic-Smart-Power-Socket`.
2. The user enters their Wi-Fi details, a device name, and the User ID shown in the web app.
3. The socket connects and adds itself to that user's devices.

## Protection and schedules

- **Editing a schedule:** nothing is sent until the user activates or saves it. If that would switch the socket straight away, the web app asks first.
- **Starting a schedule:** inside the window, the socket follows it at once. Outside, it keeps its current state until the start.
- **Trigger:** 3 power cuts of at least 0.3 s within 60 s. With protection on, the socket turns off and logs it.
- **With a schedule running:** the socket stays off until the next scheduled start or stop, or until the user changes something.
- **Long outages:** a cut longer than 30 minutes is logged, and so is the return of power.
- **Clock:** once set from the internet, it keeps running offline, so schedules and log times stay correct.

## Known limitations

- The web app's MQTT login is part of the public website, so anyone can extract it. Limit it to publish and subscribe. Real users need their own access, for example through a small backend.
- Setup uses an open Wi-Fi network and plain HTTP.
- The socket trusts the User ID that is typed in during setup.
- The socket has no clock until its first internet connection after a restart, so earlier logs get their upload time.
