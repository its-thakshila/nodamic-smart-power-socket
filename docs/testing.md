# Test guide

Run these tests on a real socket after changing the firmware or hardware. They take about 2 hours.

> [!WARNING]
> Keep the case closed, connect **no appliance**, and stay nearby. Cut mains with the wall switch. Stop if you notice heat, a smell or repeated ticking.

Start with Manual mode, Algorithm Control off, the battery switch on, and Wi-Fi available.

| # | Do this | Time | Pass if |
|---|---|---|---|
| 1 | Turn the socket on and leave it | 30 min | LED stays green, no ticking, no new "Device restarted" log |
| 2 | Turn it on and off 5 times in the app | 2 min | One click each time. Green is on, red is off |
| 3 | Socket on. Switch mains off for 20 s, then on | 1 min | App shows NO POWER, then HAS POWER |
| 4 | Algorithm off, socket on. Cut mains 3 times within a minute (3 s off, 5 s on) | 2 min | Socket stays on. Log says "no action taken" |
| 5 | Wait 1 min. Algorithm on, repeat the 3 cuts | 3 min | Socket turns off. Log says "turned OFF automatically" |
| 6 | Algorithm off. Activate a repeating schedule: starts in 2 min, lasts 3 min | 6 min | Nothing switches while you edit. Turns on at the start and off at the end |
| 7 | Algorithm on. Activate a schedule that starts in 2 min, lasts 10 min. Once on, do 3 cuts | 13 min | Turns off and stays off until the end |
| 8 | Algorithm off. Activate a one-time 3 min schedule. After it ends, turn Wi-Fi off for 1 min | 8 min | Returns to Manual and stays there |
| 9 | Activate a schedule that starts in 3 min and lasts 3 min. Turn Wi-Fi off straight away | 8 min | Still turns on and off on time |
| 10 | Algorithm on. Switch mains and battery off for 10 s, then on | 2 min | Algorithm still on, socket off, one restart log |
| 11 | Turn on Weather Alerts and set a city | 1 min | Shows "Last updated just now" |
| 12 | Socket off. Activate a schedule that includes the current time | 1 min | Asks before turning on. Cancel leaves the socket off, TURN ON switches it once |
| 13 | Hold the reset button until the LED goes dark (5 s), then release | 5 min | LED turns white. The socket can be set up again |

Test 13 deletes the socket's logs and weather location.

## LED colours

| Colour | Meaning |
|---|---|
| Green | Socket on |
| Red | Socket off |
| White | Setup mode |
| Blue | Reset button held |
| Dark | Release the button to reset, or no mains power |

## If something fails

| Problem | Check first |
|---|---|
| LED dark and socket offline | The ESP32 is fully pushed into its slot |
| Only the reset button fails | The ESP32's right-hand row of pins, especially pin 10 |
| Socket turns off by itself | "Device restarted" messages in Power Cut Logs |
