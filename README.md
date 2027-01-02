# Smart Power Socket 🔌

![Project Status](https://img.shields.io/badge/Status-Active-brightgreen)
![Hardware Version](https://img.shields.io/badge/Hardware-v2.0-blue)
![Web App](https://img.shields.io/badge/Web_App-React-61dafb)

Welcome to the repository for the **Smart Power Socket**, a complete end-to-end IoT project. This socket enables remote power toggling, smart scheduling, power cut detection with automatic protection, and weather alerts.

## 📁 Repository Structure

We use a monorepo structure to keep all related domains of this project together:

- **[`/webapp`](./webapp/)**: The frontend React web application for monitoring and controlling the smart sockets.
- **[`/firmware`](./firmware/)**: The code that runs on the embedded microcontroller (e.g., ESP32/ESP8266).
- **[`/hardware`](./hardware/)**: Schematics, PCB layouts, and 3D printable enclosure designs.
- **[`/assets`](./assets/)**: Documentation media.
  - `/product-v1`: Photos of the initial prototype.
  - `/product-v2`: Photos of the high fidelity prototype.
  - `/ui-screenshots`: Screenshots of the web application in action.

## 🛠️ Components

### 1. Web Application
The web app is built with **React** and **Vite**. It provides a real-time dashboard to monitor device status, control the socket manually, and set up automated schedules. 
*See the [`webapp/README.md`](./webapp/README.md) for setup and deployment instructions.*

### 2. Firmware
The C/C++ firmware manages the hardware relays, connects to the local network, and communicates with the web app via MQTT. Power cut logs are stored in Firebase.

Each socket gets its own ID from its chip, such as `node1-a1b2c3d4e5f6`. You can see it in the web app under Device Information. To build, copy `firmware/include/secrets.example.h` to `firmware/include/secrets.h` and fill in your keys.

### 3. Hardware
The PCB, schematic and 3D printable enclosure files. See [`hardware/pcb/hardware.md`](./hardware/pcb/hardware.md).

> ⚠️ This is a prototype that switches 230 V mains. It is not safety certified. Do not build or use it without review by someone qualified in mains electronics.

## 📸 Gallery

<div align="center">
  <img src="./assets/product-v2/main-view.jpg" height="300px" alt="Smart Socket Version 2" />
  <img src="./assets/ui-screenshots/desktop-ui.png" height="300px" alt="Web App Dashboard" />
</div>

## 🚀 Getting Started

To explore the codebase locally:

1. Clone the repository: `git clone https://github.com/its-thakshila/nodamic-smart-power-socket.git`
2. Follow the specific instructions in each sub-directory (e.g., `webapp`, `firmware`) to build and run the respective components.

## 📜 License

MIT License. See [LICENSE](./LICENSE).

---
*Developed by team Nodamic*
