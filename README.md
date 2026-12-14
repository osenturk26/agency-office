# Agency Office

The live office view for [Agency](https://github.com/osenturk26/agency-os): a 3D
office where each of the 35 research agents is a character you can watch work.

```bash
git clone https://github.com/osenturk26/agency-office.git
node agency-office/server.js
```

Then open <http://localhost:4717>. The `/agency` plugin starts this for you —
`scripts/open-office.sh` finds this directory, brings the server up and
remembers where it is.

## What you are looking at

- **Desk width follows the model.** `opus` gets the widest desk, `haiku` the narrowest. `source-verifier` has no model at all — it is a deterministic script — so it sits at the narrowest desk and the detail panel says so.
- **Shirt colour is the department.** Intelligence, Strategy, Product & Brand, Engineering, Growth, Audit.
- **Leads have permanent desks.** Agents hot-desk: they take whatever is free and give it up when they finish.
- **Working means sitting at a monitor and typing.** Agents in the same wave with a shared task sit at the meeting table instead.
- **A finished agent does something.** Foosball, the console, the coffee counter, a phone, a conversation in the corner — or it walks out through the door. Roughly a third leave straight away. Nobody stands around idling.
- **An errored agent** goes to the coffee counter with its head down and the note "tool error · will retry".

Click any figure, or any row in the roster, for its model, department, state and
current task.

## It reads real events

The server watches `~/.agency/latest.jsonl` and publishes each line over SSE at
`/events`. Schema v1:

| Event | Meaning |
|---|---|
| `session_started` | A new round began; the panel resets |
| `wave_plan` | Who is in this wave, which department, which model, doing what |
| `agent_started` | The agent sat down |
| `agent_finished` | Done — carries `duration_ms` |
| `agent_error` | The agent failed |
| `awaiting_approval` | A decision gate |
| `round_finished` | The round closed |

The **timing comes from Claude Code hooks** on the subagent tool, not from the
orchestrator's own account of itself — so what you watch is when things actually
ran. The orchestrator writes only the meaning: `wave_plan`.

Connect late and the server replays everything so far, so opening the office
mid-round costs you nothing.

**With no stream** it plays a sample scenario and says so on the bottom line. It
never presents sample data as real, and the moment a real event arrives the
sample stops — the two never run at once.

## Try it without the agency

```bash
node server.js &
AGENCY_HOME=~/.agency node /path/to/agency-os/scripts/write-event.js \
  session_started --project demo --round 1
```

Keep writing events and the office follows along.

## Controls

Drag to orbit, wheel to zoom, click an agent for detail. Pause, speed (×1 / ×2 /
×4) and restart are at the bottom left. Skip is disabled on a live stream —
fast-forwarding something that is actually happening means nothing.

## How it is built

Plain ES modules and [three.js](https://threejs.org) (MIT), vendored in
`vendor/`. No build step, no bundler, no package manager.

Every piece of furniture and every character is **procedural** — generated in
code, not loaded from an asset pack. Desks, chairs, monitors with four kinds of
screen, the foosball table down to its score counters, the plants, the glass
door standing open onto a lit corridor. That is not a flourish: there is no
licence-clear free isometric office pack with desks, computers and characters,
so the only honest way to ship this was to build it.

```
index.html          markup and the HUD
server.js           static server + SSE event stream
js/roster.js        agents, departments, states, the sample scenario
js/furniture.js     all procedural furniture and the room
js/agent.js         the articulated character and its eight poses
js/stream.js        the live event stream
js/main.js          scene, layout, behaviour, interaction, HUD
```

## Adding an agent

The roster here and the agent files in
[agency-os](https://github.com/osenturk26/agency-os) are two halves of the same
thing, and nothing checks that they agree. Add an agent there with
`tools/make-agents.py`, then add a matching row to `js/roster.js`:

```js
a('your-agent', 'intel', 'sonnet', 1, 'what it is doing right now'),
```

Without that row the agent still runs — the agency does not depend on this
repo — it just has no desk to sit at, so you will not see it.

The fifth field is the fallback task text, used by the sample scenario and
whenever a `wave_plan` event does not carry one.

## Licence

MIT.
