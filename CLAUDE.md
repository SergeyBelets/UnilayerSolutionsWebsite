# Rules for this repository

- Browser storage is forbidden: no localStorage, sessionStorage, indexedDB, cookies written by site code. State lives in memory or on the server.
- No hardcode: addresses, URLs, contacts, dates, amounts live only in `config.js`. Content modules reference them with `{cfg:path}` placeholders.
- No mocks and no stubs. A value that is not configured renders a visible marker; `npm run check:release` fails on it.
- No fallbacks. A failing build or check is a successful debug.
- Do not delete existing code and do not touch code unrelated to the current task.
- Code and comments in English. Conversation with the owner in Russian.
- No link to the old site anywhere (`scripts/check.mjs` enforces it).
- Claims discipline: the service does NOT protect against a quantum attack and must never be described that way. The Taproot output key is visible on-chain from the moment of deposit, so "key is not published at deposit" must not be claimed. The "up to 4 orders of magnitude" figure is the owner's estimate; no method is published.
- Do not commit or push unless the owner asks.
