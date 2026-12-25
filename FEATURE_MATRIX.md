# Gojo feature matrix (web v1.2 / core v1.2)

Status key
- **WEB-TESTED**: exercised in the jsdom harness (tests/smoke.js) against fake Core, cloud and custom endpoints.
- **GATEWAY-TESTED**: exercised live against the gateway with a fake upstream (tests/approvals_test.sh).
- **BUILT**: code present, not exercised yet.
- **NOT CARRIED**: exists in a memory, not in the web app. Reason given.
- **NOT BUILT**: planned in a memory, no code.

Nothing here has been run on the iPhone or on the Tecno/Nord. The next real check is the device test in the README.

## 1. Gojo Android app (GOJO_MASTER_PROJECT_MEMORY)

| Item | Status in web v1.2 | Note |
|---|---|---|
| Router mode OMNI (sequential fallback) | WEB-TESTED | Omni: Core, custom, on-device; cloud only if allowed |
| Router mode NINE (parallel race, first OK wins) | WEB-TESTED | Losers are cancelled; 25 s stall guard |
| Router mode FREE (free-tier providers only) | WEB-TESTED | Core, free cloud, on-device |
| Router mode VANS (stream-capable first, then Omni) | NOT CARRIED | Every web provider already streams, so it adds nothing here |
| Router mode LITELLM (needs a base URL) | WEB-TESTED as Custom endpoint | Any https OpenAI-compatible server; LAN http is blocked by the browser |
| Router mode AIRLLM (unavailable) | NOT CARRIED | Was an explanatory error in Android |
| 11 cloud providers | NOT CARRIED (3 + custom) | Groq, Gemini, OpenRouter, plus custom. Add more by model/base in the custom card |
| Sensitive-term routing (never to cloud) | WEB-TESTED | Same term list as gateway config.json |
| Persona and capability honesty | BUILT | Base prompt forbids claiming actions the app cannot do |
| Creator recognition (TALHA) | NOT CARRIED | Not in web prompt; add to BASE if wanted |
| Roles: GENERALIST, PROJECT, RESEARCHER, REVIEWER, CODER, HARNESS, BUILDER | WEB-TESTED (partly) | Captain (generalist), Planner (project), Scout (researcher), Reviewer, Builder (coder/builder), Dante (harness) |
| Role router by keywords | WEB-TESTED | Auto agent; regex rules in ROLE_RULES |
| Role tool limits enforced | NOT CARRIED | Web app has no tools |
| Threads with scope UNIFIED / SOLO | WEB-TESTED | Per-chat scope toggle in Library; shown in the chat status line |
| Threads HYBRID / FORK | NOT CARRIED | Not implemented in Android either (memory: write-isolated only) |
| Master memory read by UNIFIED threads | WEB-TESTED (typed notes) | Memory notes card; not automatic |
| Persistent SQLite memory | NOT CARRIED | Browser localStorage only; see Library backup |
| Streaming, typing indicator | WEB-TESTED | Stop button, Esc key |
| Model selector chips, system prompt | WEB-TESTED | Mode row, depth, format, custom prompt via agents |
| Theme engine (11 palettes) | NOT CARRIED (5 themes + hue/radius/depth/glass) | Palette values not in memory, so none invented |
| Six-eyes logo, status strip, pill strip | BUILT (status pill and meta line) | Visual parity not attempted |
| Animated background, cursed-energy spinner | BUILT (ambient orbs, reduce motion) | |
| Multimodal image input | NOT CARRIED | The Core model is text-only |
| TTS (system and neural) | WEB-TESTED (code path); audio not verified | Neural voice downloads Kokoro once |
| Tool tiers READ / WRITE / PRIVILEGED with approval | PARTLY: approvals panel (GATEWAY-TESTED) | No tools exist to approve yet |
| Approval pause popup | BUILT (approval list with approve/deny) | |
| Termux run UI (6 allow-listed buttons) | NOT CARRIED | Needs a safe command channel first |
| On-device FunctionGemma router, native tool calls | NOT CARRIED | Android-only runtime |
| Fabric transport to OnePlus/iPhone nodes | NOT BUILT | Memory: MISSING |
| Semantic memory (embeddings) | NOT BUILT | Memory: MISSING |
| Key redaction in packager, key storage | BUILT | Backups exclude keys; keys stay in browser storage |

## 2. Gateway and web app (gojo-master-memory-v2)

| Item | Status in web v1.2 | Note |
|---|---|---|
| Gateway: OpenAI-compatible chat (JSON and SSE) | GATEWAY-TESTED | |
| Gateway: models, status, health | GATEWAY-TESTED | Version now 1.2 |
| Gateway: API key with constant-time check | GATEWAY-TESTED (401) | |
| Gateway: rate limit, one slot, thermal and battery guard | BUILT (guard values shown in Network) | Sensors on the Tecno not yet verified |
| Gateway: context trimming, max_tokens cap | BUILT (gateway side) | |
| Gateway: local by default, cloud explicit only | WEB-TESTED | Web app now matches: Omni needs "Allow cloud" |
| Gateway: approvals create, poll, expiry | GATEWAY-TESTED | |
| Gateway: approvals list and decide over HTTP | GATEWAY-TESTED (NEW in 1.2) | Lets the phone record a decision |
| Gateway: live CORS allow-list | GATEWAY-TESTED | Pages origin confirmed in preflight |
| Watchdog, tunnel, start/stop, origin CLI | Not changed in 1.2 | Desktop-side, see README |
| Web W1 five tabs, sliding views, swipe | WEB-TESTED (tabs via click) | Swipe not exercised |
| W2 gliding indicator | BUILT | |
| W3 connection pill | WEB-TESTED | |
| W4 streaming, Stop, Esc | WEB-TESTED (stream); Esc BUILT | |
| W5 regenerate, copy, copy code, speak | BUILT | Speak needs a speech engine |
| W6 "via" label | WEB-TESTED (meta line) | Shown per reply |
| W7 stall watchdog (25 s) | WEB-TESTED (race timer), BUILT (single provider) | |
| W8 provider fallback | WEB-TESTED | Order now policy-aware |
| W9 modes: Auto, Core, Cloud, On-device | WEB-TESTED | Auto renamed Omni; old saves migrate |
| W10 depth and format presets | BUILT | |
| W11 system prompt with date and time | WEB-TESTED | Plus per-message agent, notes |
| W12 last 12 messages sent | WEB-TESTED | |
| W13 voice input | BUILT | Safari support varies |
| W14 library: search, open, rename, delete, clear | BUILT | |
| W15 export chat to Markdown | BUILT | |
| W16 agents: Captain, Sensei, Scout, Builder, Dante | WEB-TESTED | Plus Auto, Reviewer, Planner |
| W17 network status panel | BUILT | Reads the 1.2 status fields |
| W18 Reconnect, last seen | BUILT | |
| W19 latency (3 pings) | BUILT | |
| W20 connect: paste JSON from clipboard, https check | BUILT | |
| W21 cloud keys per service | WEB-TESTED (key used) | |
| W22 on-device WebGPU models | BUILT (not tested: no WebGPU in harness) | |
| W23 voice output, neural voice | BUILT | |
| W24 look and feel | BUILT | |
| W25 animated background, 3D, reduce motion | BUILT | |
| W26 health every 30 s while visible | BUILT | |
| W27 install card | BUILT | |
| W28 offline shell (service worker) | BUILT | Cache renamed; old caches cleared on activate |
| W29 settings apply live | BUILT | |
| W30 ambient and 3D visuals | BUILT | |
| N8 approvals UI in web app | WEB-TESTED (NEW in 1.2) | |
| Latency and "via" labels | WEB-TESTED | |

## 3. OnePlus Nord memory (nord-master-memory-v2.1)

The Nord runbook is device-side (ADB, fastboot, Magisk, Termux, llama-server). None of it runs inside the web app, so it is not carried. The parts that matter to the app are:

| Item | Status | Note |
|---|---|---|
| Inference on :8080 behind the gateway | Gateway concern | Gateway talks to 127.0.0.1:8080 only |
| Root policy (approval-gated, pinned hashes, denied commands) | NOT CARRIED | Belongs to a root broker, which is not built here |
| Verification block before trusting state | Desktop task | Run before any device change |
| Pinned installers, no curl-pipe-bash | Policy | Not an app feature |
| No Play Integrity bypass | Policy | Dropped from roadmap per §1 of that memory |

## Known gaps to decide next
1. Which device is the server now (Tecno or Nord). The memories disagree.
2. Whether Omni should allow cloud by default. It is off here, to match the gateway rule.
3. Whether approvals should record decisions only, or later also run a command through a broker. Running needs its own design and approval.
4. Replace the generated ring icons with real artwork if wanted (none in memory).
