Gojo web app v1.3 (server: OnePlus, primary)

Files: index.html, sw.js, manifest.json, icon-180.png, icon-512.png, DECISIONS.md, FEATURE_MATRIX.md, tests/smoke.js

1. Put the folder on GitHub Pages (public repo, Pages from main / root). The app is then at https://YOURNAME.github.io/REPO/
2. On the OnePlus (Termux): python3 ~/.gojo/core/gojo.py origin add https://YOURNAME.github.io
   Gojo Core must be 1.3 for the server-decisions panel. 1.2 still works; that panel shows "–".
3. In Safari on the iPhone: open the Pages URL, Settings > Connect Gojo Core > Paste (after "gojo.py connect --copy" in Termux), Test & save.
   Then Share > Add to Home Screen.

What changed from 1.2
- Memory scopes per chat: Unified, Solo, Hybrid (reads notes), Fork (reads a frozen copy of the notes taken when you first fork the chat). Tap the scope button in Library to cycle.
- Custom endpoint presets: Groq, Google Gemini, OpenRouter, Cerebras, SambaNova. A preset fills the address only; type the model name.
- Network shows the server serving the chat and the active decision settings from Core.
- The app identifies its creator (TALHA).
- Settings lists what is covered and what is still not carried over.

Decisions (see DECISIONS.md for every option)
1. Approvals: record only (default), broker execution (reserved), or server-only decisions.
2. Server: OnePlus only (default), OnePlus primary with a Tecno standby, or Tecno primary.
3. Cloud: explicit only (default), fallback in Omni, or never. Sensitive text never goes to cloud.

Tests
- App: node tests/smoke.js (needs jsdom: npm i jsdom). 18 checks: routing, sensitive block, race, agents, scopes, presets, creator line, decisions panel, approvals.
- Gateway: tests/approvals_test.sh in the core 1.3 package, against a running gateway.

Not verified on a device yet: Safari rendering, install, swipe, voice, on-device WebGPU, tunnel from the iPhone, OnePlus failover in practice.

Security
- The gateway URL and API key live only in this browser. Use "Forget connection" on a shared device.
- Never paste the API key in chat, a repo or a screenshot.
- After "connect --copy", clear the clipboard: termux-clipboard-set ""
