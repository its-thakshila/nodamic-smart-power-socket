// Checks database.rules.json against the local Firebase emulator.
// Run with: npm run test:rules
import { after, test } from "node:test";
import assert from "node:assert/strict";

const PROJECT = "demo-node1";
const HOST = process.env.FIREBASE_DATABASE_EMULATOR_HOST ?? "127.0.0.1:9000";

// The emulator accepts unsigned tokens
const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
function token(uid, provider) {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    iss: `https://securetoken.google.com/${PROJECT}`,
    aud: PROJECT,
    sub: uid,
    user_id: uid,
    iat: now,
    exp: now + 3600,
    auth_time: now,
    provider_id: provider === "anonymous" ? "anonymous" : undefined,
    firebase: { sign_in_provider: provider, identities: {} },
  };
  return `${encode({ alg: "none", typ: "JWT" })}.${encode(payload)}.`;
}

const TOKENS = {
  nobody: null,
  owner: token("userA", "google.com"),
  otherUser: token("userB", "google.com"),
  socket: token("socket1", "anonymous"),
};

const url = (path, auth) =>
  `http://${HOST}/${path}.json?ns=${PROJECT}-default-rtdb${auth ? `&auth=${auth}` : ""}`;

async function allowed(who, method, path, body) {
  const res = await fetch(url(path, TOKENS[who]), {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return res.status === 200;
}

const USER = "users/userA";
const DEVICE = `${USER}/devices/node1-aabbccddeeff`;
const LOG = `${DEVICE}/logs/2027-01-02T10:00:00Z`;

after(() =>
  fetch(url(""), { method: "DELETE", headers: { Authorization: "Bearer owner" } })
);

const ALLOWED = [
  ["owner creates a profile", "owner", "PUT", `${USER}/profile`, { displayName: "A", email: "a@example.com" }],
  ["owner reads their data", "owner", "GET", USER],
  ["socket saves its name", "socket", "PUT", `${DEVICE}/name`, "My socket"],
  ["socket saves a log", "socket", "PUT", `${LOG}/details`, "Device restarted"],
  ["owner saves a weather location", "owner", "PUT", `${DEVICE}/weather`, { enabled: true }],
  ["owner removes an old log", "owner", "PATCH", "", { [LOG]: null }],
  ["socket deletes its device on reset", "socket", "DELETE", DEVICE],
];

const DENIED = [
  ["stranger reads everything", "nobody", "GET", ""],
  ["stranger writes", "nobody", "PUT", `${USER}/profile/email`, "x"],
  ["another user reads", "otherUser", "GET", USER],
  ["another user writes", "otherUser", "PUT", `${DEVICE}/name`, "x"],
  ["socket lists users", "socket", "GET", "users"],
  ["socket reads a user", "socket", "GET", USER],
  ["socket changes a profile", "socket", "PUT", `${USER}/profile/email`, "x"],
  ["socket changes weather settings", "socket", "PUT", `${DEVICE}/weather/enabled`, false],
  ["socket saves an oversized log", "socket", "PUT", `${LOG}/details`, "x".repeat(500)],
];

for (const [name, ...request] of ALLOWED) {
  test(`allowed: ${name}`, async () => assert.equal(await allowed(...request), true));
}
for (const [name, ...request] of DENIED) {
  test(`denied: ${name}`, async () => assert.equal(await allowed(...request), false));
}
