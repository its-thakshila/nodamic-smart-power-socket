# Hardware Files

This folder contains the PCB design files for the NODE 1 smart power socket.

## Included
- **NODE 1_Schematic.pdf**: Circuit schematic (August 2025, see the note below)
- **NODE 1_PCB_Top.png**: PCB top-layer render
- **NODE 1_PCB_Bottom.png**: PCB bottom-layer render
- **NODE 1_PCB.jpg**: Photo of the manufactured boards
- **NODE 1_PCB_3D_Model.zip**: 3D model of the PCB
- **NODE 1_Gerber.zip**: Gerber files used for manufacturing (December 2025)

## Pin mapping
The schematic PDF is older than the Gerber files and shows different pins. The Gerber files and the firmware use:

| Function | ESP32-C3 pin |
|---|---|
| Status LED (NeoPixel) | GPIO0 |
| Mains power sensing | GPIO1 |
| Relay | GPIO3 |
| Button | GPIO10 |
