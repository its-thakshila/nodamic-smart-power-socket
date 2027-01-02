# NODE 1 hardware

> [!WARNING]
> These files are for a mains-voltage prototype. Parts of the PCB have only about 0.5 mm between mains and low-voltage copper, and the design has no fuse or surge protection. Do not manufacture it for real use without a redesign and a qualified review.

## PCB

| File | Contents |
|---|---|
| [`node1-gerber.zip`](./pcb/node1-gerber.zip) | Gerber files used for manufacturing (December 2025) |
| [`node1-schematic.pdf`](./pcb/node1-schematic.pdf) | Schematic (August 2025, see the note below) |
| [`node1-pcb-3d-model.zip`](./pcb/node1-pcb-3d-model.zip) | 3D model of the board |
| [`node1-pcb-top.png`](./pcb/node1-pcb-top.png), [`node1-pcb-bottom.png`](./pcb/node1-pcb-bottom.png) | Layer images |
| [`node1-pcb-photo.jpg`](./pcb/node1-pcb-photo.jpg) | Manufactured boards |

**The schematic is older than the PCB.** It shows different pins for the LED, mains sensing and button, and a second supply diode (D2) that is not on the board. Use the pins in the [firmware README](../firmware/README.md#pins).

Main parts: ESP32-C3 SuperMini, HLK-5M05 5 V supply, G5LA-14 relay, and a battery with charger and boost converter.

## Enclosure

STEP files for 3D printing: [`assembly`](./enclosure/node1-assembly.step), [`front panel`](./enclosure/node1-front-panel.step), [`back panel 1`](./enclosure/node1-back-panel-1.step), [`back panel 2`](./enclosure/node1-back-panel-2.step) and [`support`](./enclosure/node1-support.step).

## Planned for the next PCB

- Wider spacing between mains and low voltage
- Fuse and surge protection
- Diode from the mains 5 V supply to the ESP32
- Secure ESP32 mounting, and USB access without removing it
- Pull-down resistor on the relay control line
