# NODE 1 firmware

Firmware for the ESP32-C3 SuperMini, built with [PlatformIO](https://platformio.org/).

## Build and upload

1. Copy `include/secrets.example.h` to `include/secrets.h` and fill in your keys. Git ignores this file.
2. **Unplug the socket from mains.** Never connect USB and mains at the same time.
3. Take the ESP32 out of the PCB and connect it by USB.
4. Build and upload:

```bash
pio run -t upload
```

5. Refit the ESP32 with every pin fully inserted. The USB end points towards the "NODE 1" text and the 5V pin is at the bottom left.

Uploading keeps the saved Wi-Fi and account details.

## Pins

| Function | GPIO |
|---|---|
| Status LED (NeoPixel) | 0 |
| Mains power sensing | 1 |
| Relay | 3 |
| Reset button | 10 |

## Good to know

- `platformio.ini` uses a partition layout with 1.9 MB app slots, because the firmware does not fit the default 1.25 MB. PlatformIO's "Flash" figure can be too low, so compare the size of `firmware.bin` with the slot.
- The relay is always off after a restart.
- See [MQTT topics](../docs/mqtt-topics.md) and the [test guide](../docs/testing.md).
