# Changming (长命)

> **An AI partner that runs on your own machine — it remembers, it can act, and it asks before it acts.**

A local AI host: a Node service plus a browser UI, with a sandbox, approval gates, and auditable memory compression. Conversations, memories, and keys stay on your machine — nothing is uploaded.

> "Changming" is the name of the persona, not the product codename.

---

![Chat page: streaming reply, tool cards, three sandbox tiers](docs/screenshots/01-chat.png)

## In three lines

- **Runs on your machine**: the server listens on `127.0.0.1` only; memories and the ledger live in local folders.
- **Remembers**: conversations are compressed into auditable summaries; memories are archived by day and can be browsed, searched, and edited.
- **Asks before acting**: out-of-bounds writes, deletes, and commands raise an approval card — you approve that one action.

## Run it in five minutes

> **Windows installer in progress.** This is the source build: you need Node 24 and three commands.
> When the one-click installer is ready, this becomes "download → double-click → paste your API key → done".
Full source-build steps below.

Prerequisites: **Windows 10/11** and **Node 24 or newer** (the sandbox executor is a Windows binary; this is a hard requirement).

```powershell
git clone <repo-url>
cd changming
npm run setup     # install dependencies (~90 packages, about a minute)
npm run init      # first-run wizard: check env, fix paths, create folders, prepare key slot
npm start         # start the service
```

Open <http://127.0.0.1:8123> in a browser.

**API key** (model access) — either way:

- Enter it in the UI under Settings — it is written to `小宿主\.env` and takes effect immediately;
- Or edit `DEEPSEEK_API_KEY` in `小宿主\.env` (the wizard copies an empty template from `.env.example`).

**One more step** (optional but recommended): let **external plugins** run safely. This needs admin rights and shows one UAC prompt.

```powershell
程序\工具\引导.cmd
```

It does three things: prepares a plugin-only node copy, adds a firewall rule blocking its outbound traffic, and creates the container profile. Skip it and **external plugins simply won't load** — by design: better not to load than to load without network isolation. The Plugins page has a "Is this machine ready?" card that shows what is missing.

## What it can do

| Capability | Where | Notes |
|---|---|---|
| Chat | Chat page | Streaming replies, collapsible reasoning, visible tool calls |
| Memory | Memory page | Timeline archived by day, relationship history, judgments; compressed text is always recoverable |
| Daily digest | Memory page | One summary per day, merging what happened that day |
| Action | Tools | File read/write, commands, background jobs, web fetch, document reading — the gates apply when you go beyond the workspace |
| Approval | Approval cards in chat | Out-of-bounds writes, deletes, and outbound commands ask first |
| Sandbox | Mode tag in the top bar | Three modes: read-only / workspace-write / full |
| Custom alarm | Background heartbeat | Wakes itself on schedule and continues working |
| Backup/restore | CLI | One-command backup and restore; restore snapshots first |
| Plugins | Plugins page | UI plugins, voice, background jobs, containers; external plugins go through the isolation chain |

## What you'll see

### It remembers
![Memory page: stats and a day-by-day timeline](docs/screenshots/05-memory.png)

### It has boundaries
![Plugins page: sandbox, external-code tier, machine readiness](docs/screenshots/02-plugins.png)

### The persona is written by you
![Persona page: constitution, self, rapport, signature](docs/screenshots/04-persona.png)

The repository ships **no persona content**. After a fresh install, `家\记忆\人格\` is empty; you write four files yourself: `宪法.md` (prepended to the prompt, only you can change it), `我.md`, `相处.md`, `签名.txt`. Once written, they are injected at the start of every turn: the constitution first (for prefix caching), then self, rapport, and signature at the tail.

### The surface can be deleted or edited
![Deleting a message: it stops being sent from this round on](docs/screenshots/06-delete.png)

![Editing a message: the surface changes, the ledger does not](docs/screenshots/07-edit.png)

A conversation has two layers: the **surface** (what is actually sent to the model this round) and the **ledger** (append-only originals). Deleting or editing only touches the surface; the ledger stays put and everything is replayable.

That is why "thinking-loop poisoning" can be cured at the root: drop the poisoned entry from the surface and the next round no longer carries it; the original is still in the ledger.

## What it can't do / boundaries

- **Windows 10/11 only**. The sandbox executors are Windows binaries.
- **Single machine, single user**. No multi-tenancy, no cloud sync, no accounts.
- **Does not upload your conversations or memories**; only the current turn is sent to the model API.
- **Model calls cost money** — from your own key's quota.
- **External plugins need the admin bootstrap first**, otherwise they don't load (see above).
- **The "passport" plugin is off by default**: it would let the model temporarily disable its own sandbox. Enable it yourself if you need it (see `docs/安装与使用.md`).
- **Local voice is optional**: `npm run setup:full` downloads binaries; without it there is no offline speech recognition or synthesis.
- **Speech synthesis needs its own engine**: the repo ships no TTS model. Copy `程序\工具\tts桥配置.example.json` to `tts桥配置.json`, fill in your engine paths (e.g. BreezeTTS2), and mind the engine's license — some voice models are personal-use only.
- **Semantic retrieval is optional**: install with `npm --prefix 程序\dsh-metabolism install` (~470MB), plus a local model (~770MB) on first use. Without it, retrieval falls back to keyword matching. The repo itself is 3.7MB; with dependencies about 15MB.
- **Don't put it under any sandbox extra root** (those directories get a low integrity label and the launcher will fail). A normal folder is fine.

## Security model

Two path filters, one approval gate, and one executor wall:

1. **Allowed roots** govern reads — a path check inside the same process.
2. **Writable roots** govern writes — a path check inside the same process; only configured directories, anything outside asks.
3. **Approval fails closed** — no answer means no.
4. **The persona constitution** — written in `家\记忆\人格\宪法.md`, prepended to the prompt; the model is asked to follow it. It is a rule, not a mechanical gate. File tools cannot modify it.

Command sandbox: tools run commands through `启动器-沙箱.exe` — a write-restricted token, capability SID and low integrity label; writes only to the workspace and allowlist. If the executor is missing, the tier degrades and the degradation is visible, never silent. The persona directory is not in the command sandbox's writable roots, so commands cannot write `宪法.md`; in degraded mode only the command-text check remains, which is weaker than the real sandbox.

Note: that filter applies to extra roots — don't set the workspace (`工作篮`) to a directory that contains the persona directory (for example pointing it at `家`). The default setup does not; if you change it that way, commands could write there again.

External plugins: App Container (zero capabilities, network denied by default), with a downgrade chain: container → restricted token → allow. It falls to the next tier only if the stronger one can't run, and the UI says which tier and why.

Four invariants (don't break them when changing code):

- **Append-only ledger**: the source text is never lost.
- **Compression is recoverable**: compressed text is archived with sequence pointers.
- **Approval fails closed**.
- **Failures leave a signal**: no silent empty catches, errors carry the underlying cause, health checks watch the rest.

Details: `docs/架构.md`.

## Development

```powershell
npm run setup:dev # install dependencies (host + UI dev deps)
npm run lint      # static checks (eslint)
npm test          # regression (node --test)
npm run ui        # three UI acceptance checks
npm run check     # all of the above
```

Rebuild the UI after changing its source:

```powershell
cd 小宿主\界面
node 打包.mjs
```

## Docs

English is limited to this README for now. The full documentation is in Chinese under `docs/` (installation, architecture, antivirus notes) and `SECURITY.md`.

## License

Apache License 2.0 — see [LICENSE](LICENSE).

Your own memory library, persona, and conversation ledger are not covered by the license — they are your data and are not in the repository.
