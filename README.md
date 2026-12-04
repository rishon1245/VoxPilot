# VoxPilot – voice-controlled AI productivity assistant
Built for **No Hands – The Wispr Challenge**. Speak (or type) commands; they run real actions on a persistent SQLite database.

## Run
Requires **Node.js ≥ 22.5** (uses built-in `node:sqlite`).
```
npm install              # installs @google/genai (only used when a key is set)
cp .env.example .env     # optional: add GEMINI_API_KEY for Gemini
npm start                # → http://localhost:3000
```
Exact command: `node --disable-warning=ExperimentalWarning server.js`

## How it works
- **Voice:** browser Web Speech API (Chrome/Edge/Safari). Live transcript appears in the editable box and runs when you stop speaking. Unsupported browser or denied mic → type commands; everything still works.
- **Wispr Flow:** VoxPilot has *no* Wispr integration. Wispr Flow is a system-level dictation tool: focus the command box and dictate with Wispr Flow, then press Enter.
- **Commands:** Google Gemini (if `GEMINI_API_KEY` is set) converts speech into a structured JSON action, which is validated against a fixed whitelist. Otherwise (or on API failure) a deterministic rule-based parser is used. No AI-generated code is ever executed. Destructive actions (delete task/project, clear completed) always ask for confirmation. API key stays on the server.
- **Reports:** statistics are computed from real data; Gemini only adds narrative insights when a key is set.
- **Storage:** `voxpilot.db` (SQLite) next to `server.js`; data survives restarts.

## Gemini setup and troubleshooting
1. `npm install`, then put your key in `.env` (same folder as `server.js`): `GEMINI_API_KEY=...` (`.env` is git-ignored; never commit it).
2. `npm run check-ai` runs 5 checks: .env found, key present, SDK installed, one real Gemini call, and one structured command validated (not executed). It never prints the key. The running app exposes the same report at `GET /api/ai-check`.
3. **Model:** if `GEMINI_MODEL` is empty VoxPilot tries `gemini-3-flash-preview`, then `gemini-flash-latest`, then `gemini-2.5-flash-lite` and keeps the first one that works. If you set `GEMINI_MODEL`, it is used as-is. If a model is rejected, `check-ai` lists the models your key can use.
4. Thinking models count thinking tokens toward the output limit, so requests use a 4096-token cap and low thinking on Gemini 3.x; a response cut off by the limit is discarded and the rule-based parser runs instead.
5. Common errors are translated: invalid key, quota/rate limit (429), permission/region (403), unavailable model, network failure.

## Features added in v2
- **Voice states:** idle → listening (live, editable transcript in the box; Esc cancels; typing takes over) → processing → success / error, with specific messages for denied mic, no speech, no device, network failure and unsupported browsers. A 12 s listening limit and a 30 s request timeout prevent stuck states. "Auto-run" can be turned off to review transcripts before running.
- **Multi-step commands:** e.g. `create project Launch and add task write blog post high priority and add task record demo due friday`. Plans with 3+ steps, or any delete, show a preview and need confirmation; smaller plans run directly. A failing step stops the plan and reports what was already applied.
- **Follow-ups:** `make it high priority`, `make it due tomorrow`, `move it to project X`, `complete it`, `add task Y to it`. "It" means the most recent task/project (in server memory, forgotten after 15 min or restart).
- **Undo:** `undo` (or the Undo button) reverts the last voice/text command that changed data, up to 10 deep, stored in SQLite. Covers create, complete, priority, due date, project moves, deletes, delete-project and clear-completed. Edits made with the mouse in the Tasks view are not undoable.
- **Daily planner:** `plan my day` or the Plan button. Groups pending tasks into Must do today (overdue + due today) / Should do next / If time allows from real due dates, priorities and completion status. With a Gemini key the model re-orders and explains; its output is rejected unless every id is real and every overdue task is included.
- **Fixes:** "overdue" and "completed" voice filters (previously listed all pending / not understood), OVERDUE flag no longer shown on completed tasks, demo data is idempotent, all user-controlled text is HTML-escaped and history `source` is whitelisted.

## Tests
`npm test` starts temporary servers on throw-away databases and runs 29 checks (rule-based mode, fallback when the SDK is missing, and the Gemini code path using a **test-only stand-in for the SDK**). Verify your real key with `npm run check-ai` (see below).

## Known limitations
- Automated tests use a test-only SDK stand-in; they do not verify your own API key. Run `npm run check-ai` with your local `.env` before presenting.
- No automated browser tests: the UI (voice states, modals, planner card) was only syntax-checked and its server contract tested. Speech recognition needs Chrome/Edge/Safari on localhost or HTTPS.
- Task edits/deletes done with the mouse, and the UI's title rename, are not part of undo. No per-task time estimates, so the planner orders work but does not schedule hours.
- Existing duplicate demo rows from older versions are not removed; use "Reset all data".

## Example commands
`add task finish demo video tomorrow high priority in project Launch` · `create project Launch` · `complete finish demo video` · `set call mom to high priority` · `move buy milk to project Personal` · `what's pending?` · `what should I work on?` · `find demo` · `generate my productivity report` · `delete task buy milk` · `clear completed tasks` · `delete project Launch`

## Stack note
Node `http` + `node:sqlite` backend, `@google/genai` for AI, vanilla JS frontend (Lucide icons load from a CDN; app works without them).
