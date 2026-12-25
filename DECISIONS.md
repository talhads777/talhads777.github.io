# Gojo decisions (v1.3)

Each decision has options. The default is what ships. Changing an option is a config edit on the OnePlus (the primary server) followed by a gateway restart. Nothing here changes the app's code.

Current device roles: **OnePlus = main device and primary server.** The Tecno is optional standby. The iPhone is the client.

---

## Decision 1: Who can approve requests, and what approval does

Approvals are requests Gojo raises for things that touch the outside world. Today they can only be recorded.

| Option | Config | What happens | Status |
|---|---|---|---|
| **A. Record only, decide from the app (default)** | `approvals.http_decide: true`, `approvals.execute: "none"` | You approve or deny in the Network tab. The decision is written to the approval file. Nothing runs. | Built and tested (gateway suite 10/10) |
| **B. Approve runs through a broker** | `approvals.execute: "broker"` | An approved request would be run by a root/command broker. | Reserved. The gateway returns 501 and records nothing until a broker exists. Needs its own design: allow-list, pinned hashes, logs. |
| **C. Decide on the server only** | `approvals.http_decide: false` | The app can list approvals but cannot approve or deny. You decide on the OnePlus with `gojo.py approve <id>`. | Built and tested (403 on HTTP decide) |

Recommendation: A now. Move to C if you want the phone never to be able to decide. B is a separate project, because it is the only option that makes an approval do something.

## Decision 2: Which device serves Gojo

| Option | Config | Behaviour | Status |
|---|---|---|---|
| **A. OnePlus only (default)** | `servers: [{name:"oneplus", url:"http://127.0.0.1:8080"}]` | All local chat goes to the OnePlus llama-server. | Tested |
| **B. OnePlus primary, Tecno standby** | `servers` lists oneplus first, then tecno with its address (over Tailscale) and key | If the OnePlus call fails (connection refused, error), the next server is tried. The status shows which one answered. | Tested with a dead primary (failover works) |
| **C. Tecno primary, OnePlus standby** | Same list, Tecno first | As B with the order swapped. | Same code path as B |

Notes:
- A failover only happens when the request fails, not when the device is slow.
- Standby addresses over Tailscale need the Tecno's tailnet address, which is not in any memory. Fill it in when you choose B.
- Each server can have its own key. Empty means the main key.

## Decision 3: Whether cloud can answer

Cloud is any hosted free-tier API (Groq, Gemini, OpenRouter, Cerebras, SambaNova, or a custom endpoint). Sensitive terms (password, api key, secret, token, IBAN, SSN, bank account) never reach cloud under any option.

| Option | Where it is set | Behaviour | Status |
|---|---|---|---|
| **A. Explicit only (default)** | Gateway: `cloud.allow_fallback: false`. App: Omni's "Allow cloud" off. | Cloud answers only when you pick Cloud, Free or Nine in the app. | Tested |
| **B. Cloud as fallback in Omni** | Gateway: `cloud.allow_fallback: true` (needs `cloud.enabled: true` and a key file). App: "Allow cloud in Omni" on. | If the local servers fail, the gateway retries once on cloud. | Tested (local dead → cloud answered) |
| **C. Cloud never** | `cloud.enabled: false` | Cloud modes return no provider in the app. | Gateway and app both respect this |

Notes:
- The app and the gateway each enforce the rule. Turning off either one is not enough to send sensitive text to cloud, because the other still blocks it.
- Gateway fallback happens on the server, so the phone's "Allow cloud" switch only controls what the app itself sends.

---

## How to change an option (on the OnePlus, in Termux)

```
python3 - <<'PY'
import json, pathlib
p = pathlib.Path.home() / ".gojo" / "config.json"
c = json.loads(p.read_text())
c["approvals"] = {"timeout_s": 300, "http_decide": True, "execute": "none"}   # decision 1, option A
c["servers"] = [{"name": "oneplus", "url": "http://127.0.0.1:8080"}]          # decision 2, option A
c["cloud"]["allow_fallback"] = False                                          # decision 3, option A
p.write_text(json.dumps(c, indent=2)); print("saved")
PY
~/.gojo/stop.sh; ~/.gojo/start.sh
curl -s -H "Authorization: Bearer $(cat ~/.gojo/api_key.txt)" http://127.0.0.1:8787/v1/status | python3 -c "import sys,json;print(json.load(sys.stdin)['decisions'])"
```

The last line prints the active settings. The app shows the same values in Network → Server decisions.
