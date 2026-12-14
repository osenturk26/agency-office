/**
 * stream.js — wires the live event stream into the office driver.
 *
 * The server publishes the lines of `~/.agency/latest.jsonl` over SSE at
 * `/events`. The moment the first real event arrives the scene drops the
 * sample scenario and listens only to the stream — if both played at once the
 * office would be lying.
 *
 * Schema v1: session_started · wave_plan · agent_started · agent_finished ·
 *            agent_error · awaiting_approval · round_finished
 */

const DEPT_NAME = {
  intel: 'Intelligence', strategy: 'Strategy', product: 'Product & Brand',
  tech: 'Engineering', growth: 'Growth', audit: 'Audit',
};

/** ms → "12s" / "3m 20s" */
export function formatDuration(ms) {
  if (typeof ms !== 'number' || !isFinite(ms) || ms < 0) return null;
  const sec = Math.round(ms / 1000);
  if (sec < 60) return sec + 's';
  const min = Math.floor(sec / 60);
  return min + 'm' + (sec % 60 ? ' ' + (sec % 60) + 's' : '');
}

/**
 * @param {object} office  the driver from main.js: phase / agentEnter /
 *                         agentFinish / agentError / restart / assignTask
 * @param {object} hooks   { goLive(), setStatus(text) }
 */
export function connectStream(office, hooks) {
  if (typeof EventSource === 'undefined') return null;

  let es;
  try { es = new EventSource('/events'); } catch (_) { return null; }

  const plan = new Map();     // agent → { department, model, task, meeting }
  let live = false;
  let project = null;

  const goLive = () => {
    if (live) return;
    live = true;
    hooks.goLive();
  };

  es.onopen = () => hooks.setStatus('connected to the stream · waiting for an event');

  es.onerror = () => {
    // EventSource reconnects on its own; saying so is enough.
    hooks.setStatus(live ? 'stream dropped · reconnecting' : 'no stream · sample scenario');
  };

  es.onmessage = (e) => {
    let o;
    try { o = JSON.parse(e.data); } catch (_) { return; }
    if (!o || o.v !== 1 || typeof o.event !== 'string') return;

    switch (o.event) {
      case 'session_started':
        goLive();
        project = o.project || null;
        plan.clear();
        office.restart();
        office.phase((project ? project + ' · ' : '') + 'Round ' + (o.round ?? '?') + ' starting');
        break;

      case 'wave_plan': {
        goLive();
        if (o.project) project = o.project;
        const list = Array.isArray(o.agents) ? o.agents : [];
        for (const a of list) {
          if (!a || !a.agent) continue;
          plan.set(a.agent, {
            department: a.department, model: a.model,
            task: a.task, meeting: !!(a.meeting ?? o.meeting),
          });
          if (a.task) office.assignTask(a.agent, a.task);
        }
        const d = DEPT_NAME[list[0] && list[0].department] || '';
        office.phase((project ? project + ' · ' : '')
          + 'Round ' + (o.round ?? '?') + ' · Wave ' + (o.wave ?? '?')
          + ' — ' + list.length + ' agent' + (list.length === 1 ? '' : 's')
          + (d ? ' · ' + d : ''));
        break;
      }

      case 'agent_started': {
        goLive();
        const p = plan.get(o.agent);
        if (p && p.task) office.assignTask(o.agent, p.task);
        office.agentEnter(o.agent, p ? p.meeting : false);
        break;
      }

      case 'agent_finished': {
        goLive();
        const d = formatDuration(o.duration_ms);
        office.agentFinish(o.agent, d ? 'done · ' + d : 'finished');
        break;
      }

      case 'agent_error':
        goLive();
        office.agentError(o.agent);
        break;

      case 'awaiting_approval':
        goLive();
        office.phase('decision gate — ' + (o.question || 'waiting for approval'));
        break;

      case 'round_finished':
        goLive();
        office.phase('Round ' + (o.round ?? '?') + ' finished'
          + (project ? ' · ' + project + '/00-BRIEF.md' : ''));
        break;
    }
  };

  return es;
}
