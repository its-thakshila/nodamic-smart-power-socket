# MQTT topics

Every topic starts with the device ID, for example `node1-a1b2c3d4e5f6/relay/set`.

## Sent to the socket

| Topic | Payload | Retained |
|---|---|---|
| `relay/set` | `ON` or `OFF` | No |
| `algorithm/set` | `ON` or `OFF` (power cut protection) | No |
| `schedule/set` | Schedule JSON | Yes |
| `schedule/enable` | `ON` or `OFF` | Yes |
| `relay/get`, `algorithm/get`, `power/get`, `schedule/get` | `STATUS` asks for the current value | No |

Never retain `relay/set`. The broker would repeat the command every time the socket reconnects.

## Sent by the socket

All of these are retained.

| Topic | Payload |
|---|---|
| `relay/status` | `ON` or `OFF` |
| `algorithm/status` | `ON` or `OFF` |
| `power/status` | `HAS` or `NO` (mains power) |
| `schedule/status` | Schedule JSON, plus `enabled` and `inside` |
| `presence` | `online`, or `offline` when the connection is lost |
| `lastSeen` | Time in milliseconds, every 2 seconds |

When a one-time schedule ends, the socket also sends `OFF` to `schedule/enable`.

## Schedule JSON

```json
{
  "start": "08:00",
  "end": "17:30",
  "repeat": true,
  "mode": "ON",
  "tz_offset_min": 330
}
```

- `mode` is the socket's state between `start` and `end`.
- `repeat: false` runs the schedule once.
- `tz_offset_min` is the user's offset from UTC in minutes.
- An `end` earlier than `start` runs overnight.
