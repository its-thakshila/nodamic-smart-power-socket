# NODE 1 | Smart Power Socket

![Hardware](https://img.shields.io/badge/hardware-v2.0-blue)
![Firmware](https://img.shields.io/badge/firmware-ESP32--C3-red)
![Web app](https://img.shields.io/badge/web_app-React-61dafb)
![License](https://img.shields.io/badge/license-MIT-green)

NODE 1 is an open-source smart power socket by [Nodamic](https://nodamic.com). Control it from anywhere, run it on a schedule, and protect your appliances from frequent power cuts.

<div align="center">
  <img src="./assets/product-v2/main-view.jpg" height="240" alt="NODE 1 smart power socket" />
  <img src="./assets/ui-screenshots/desktop-ui.png" height="240" alt="NODE 1 web dashboard on a computer" />
  <img src="./assets/ui-screenshots/mobile-ui.png" height="240" alt="NODE 1 web dashboard on a phone" />
</div>

> [!WARNING]
> NODE 1 is a prototype that switches 230 V mains. It is not safety certified, and the spacing between mains and low voltage on the current PCB is too small for a finished product. Do not build or use it without review by someone qualified in mains electronics.

## Features

- **Remote control:** turn the socket on or off from any browser.
- **Schedules:** daily or one-time. They keep running without Wi-Fi.
- **Power cut protection:** turns the socket off after 3 power cuts within a minute.
- **Power cut logs:** saved on the socket and uploaded when it reconnects.
- **Weather alerts:** warnings for storms, high wind and heavy rain in the web app.
- **Battery backup:** the socket stays online during a power cut.

## How it works

```mermaid
flowchart LR
  App[Web app] <-- "control and status" --> MQTT[(MQTT broker)]
  MQTT <--> Socket[NODE 1 socket]
  Socket -- "name and logs" --> DB[(Firebase)]
  App <-- "login, devices, logs" --> DB
  App -- "forecast" --> Weather[WeatherAPI]
```

See [docs/architecture.md](./docs/architecture.md) for details.

## Repository

| Folder | Contents |
|---|---|
| [`firmware/`](./firmware/) | ESP32-C3 firmware (PlatformIO, Arduino) |
| [`webapp/`](./webapp/) | Web dashboard (React, Vite) and Firebase database rules |
| [`hardware/`](./hardware/) | Schematic, PCB and enclosure files |
| [`docs/`](./docs/) | Architecture, MQTT topics and test guide |
| [`assets/`](./assets/) | Photos and screenshots |

## Getting started

You need a [HiveMQ Cloud](https://www.hivemq.com/) cluster or another MQTT broker with TLS and WebSockets, a [Firebase](https://firebase.google.com/) project, and a [WeatherAPI](https://www.weatherapi.com/) key.

1. Set up and deploy the [web app](./webapp/README.md).
2. Build and upload the [firmware](./firmware/README.md).
3. Check the socket with the [test guide](./docs/testing.md).

## License

[MIT](./LICENSE) © 2025 Nodamic
