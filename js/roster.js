// Roster and scenario data — what the office scene feeds on.
// In a real run this comes from the ~/.agency/latest.jsonl event stream.

export const DEPTS = {
  intel:    { name: 'Intelligence',   colour: 0x4FC3F7, shirt: 0x3d6b86, zone: [1.0, 1.0, 6.4, 5.2] },
  tech:     { name: 'Engineering',    colour: 0x4DB6AC, shirt: 0x3a6b66, zone: [8.0, 1.0, 13.4, 5.2] },
  strategy: { name: 'Strategy',       colour: 0xBA68C8, shirt: 0x6b4a73, zone: [1.0, 6.3, 6.4, 10.3] },
  product:  { name: 'Product & Brand',colour: 0xFFB74D, shirt: 0x8a6433, zone: [1.0, 10.9, 6.4, 14.9] },
  growth:   { name: 'Growth',         colour: 0x81C784, shirt: 0x4d6b50, zone: [7.6, 10.9, 13.4, 14.9] },
  audit:    { name: 'Audit',          colour: 0xE57373, shirt: 0x7d4444, zone: [15.2, 6.3, 19.2, 9.9] },
};

export const ROOM    = { x: 20, z: 16.4, h: 3.2 };
export const BOSS_Z  = [15.2, 1.0, 19.2, 5.2];
export const MEETING = [7.6, 6.4, 13.2, 10.2];
export const BREAK   = [14.4, 10.4, 19.5, 15.9];   // the break room
export const DOOR    = { x: 0.3, z: 7.6 };         // dead centre of the door gap
export const COFFEE  = { x: 14.9, z: 15.3 };

const a = (id, dept, model, round, task) => ({ id, dept, model, round, task });

export const AGENTS = [
  // ── Round 1 · discovery ──────────────────────────────────────────
  a('market-analyst',          'intel',    'sonnet', 1, 'sizing TAM/SAM/SOM'),
  a('competitor-hunter',       'intel',    'sonnet', 1, 'building competitor cards'),
  a('voice-of-customer',       'intel',    'sonnet', 1, 'scanning Reddit + G2 reviews'),
  a('market-picker',           'intel',    'sonnet', 1, 'scoring candidate countries'),
  a('trend-scanner',           'intel',    'haiku',  1, 'pulling the interest curve'),
  a('name-and-domain',         'intel',    'sonnet', 1, 'checking domain availability'),
  a('pricing-model',           'intel',    'sonnet', 1, 'building plan structure'),
  // ── Round 1 · synthesis ──────────────────────────────────────────
  a('opportunity-hunter',      'intel',    'opus',   1.5, 'writing OPPORTUNITY-MATRIX.md'),
  a('synthetic-panel',         'intel',    'sonnet', 1.5, '100 synthetic buyers · SSR scoring'),
  // ── Round 2 · blueprint ──────────────────────────────────────────
  a('meta-ad-library',         'intel',    'sonnet', 2, 'Meta Ads Library · active ads'),
  a('ad-spy',                  'intel',    'haiku',  2, 'scanning Google Transparency'),
  a('regulation-analyst',      'strategy', 'sonnet', 2, 'checking GDPR and local rules'),
  a('positioning-strategist',  'strategy', 'opus',   2, 'building the message architecture'),
  a('unit-economics',          'strategy', 'sonnet', 2, '24-month cash projection'),
  a('premortem-analyst',       'strategy', 'opus',   2, 'writing 10 failure scenarios'),
  a('moat-analyst',            'strategy', 'sonnet', 2, 'measuring time-to-copy'),
  a('product-architect',       'product',  'sonnet', 2, 'MVP scope · build order'),
  a('ux-architect',            'product',  'sonnet', 2, 'deriving the screen list'),
  a('design-direction',        'product',  'sonnet', 2, 'visual language references'),
  a('tech-architect',          'tech',     'opus',   2, 'justifying the stack decision'),
  a('infra-and-cost',          'tech',     'sonnet', 2, 'monthly cost at three scales'),
  a('repo-hunter',             'tech',     'haiku',  2, 'scanning GitHub libraries'),
  a('integrations-researcher', 'tech',     'sonnet', 2, 'Stripe / Paddle / local providers'),
  a('security-architect',      'tech',     'sonnet', 2, 'building the threat model'),
  a('devops-planner',          'tech',     'sonnet', 2, 'planning CI/CD + environments'),
  // ── Round 3 · launch ─────────────────────────────────────────────
  a('channel-strategist',      'growth',   'sonnet', 3, 'allocating channel budget'),
  a('seo-architect',           'growth',   'sonnet', 3, 'building intent clusters'),
  a('ai-visibility',           'growth',   'sonnet', 3, 'AI search visibility'),
  a('content-planner',         'growth',   'sonnet', 3, '12-week content calendar'),
  a('ads-planner',             'growth',   'sonnet', 3, 'campaign architecture'),
  a('social-strategist',       'growth',   'sonnet', 3, 'platform post templates'),
  a('launch-planner',          'growth',   'sonnet', 3, 'planning the PH/HN day'),
  a('sales-planner',           'growth',   'sonnet', 3, 'funnel + demo flow'),
  // ── Audit ────────────────────────────────────────────────────────
  a('contradiction-auditor',   'audit',    'opus',   9, 'cross-note consistency'),
  a('source-verifier',         'audit',    'script', 9, 'auditing source labels'),   // a script, not an agent
];

export const LEADS = [
  { id: 'lead · intelligence', dept: 'intel' },
  { id: 'lead · engineering',  dept: 'tech' },
  { id: 'lead · strategy',     dept: 'strategy' },
  { id: 'lead · product',      dept: 'product' },
  { id: 'lead · growth',       dept: 'growth' },
  { id: 'lead · audit',        dept: 'audit' },
];

export const STATE = {
  ABSENT: 'not in yet', WALKING: 'walking', WORKING: 'working',
  MEETING: 'in a meeting', FOOSBALL: 'at the foosball table', CONSOLE: 'on the console',
  COFFEE: 'getting coffee', CHATTING: 'chatting', PHONE: 'on the phone',
  BREAK: 'on a break', ERROR: 'error', LEFT: 'left the building',
};

export const STATE_COLOUR = {
  [STATE.WORKING]: 0x5BC98B, [STATE.MEETING]: 0x6AA9FF,
  [STATE.FOOSBALL]: 0xB388FF, [STATE.CONSOLE]: 0xB388FF, [STATE.BREAK]: 0x8c94a8,
  [STATE.COFFEE]: 0xC08457, [STATE.CHATTING]: 0x7FCFC4, [STATE.PHONE]: 0x9FA8DA,
  [STATE.ERROR]: 0xE5635F,
  [STATE.WALKING]: 0xC9A227, [STATE.ABSENT]: 0x3a4052, [STATE.LEFT]: 0x3a4052,
};

/** The states that count as "on a break" in the header counters. */
export const ON_BREAK = [STATE.FOOSBALL, STATE.CONSOLE, STATE.COFFEE,
                         STATE.CHATTING, STATE.PHONE, STATE.BREAK];

// Desk width follows the model. `script` is for source-verifier, which runs no
// model at all: it shows up in the roster but sits at the narrowest desk.
export const MODEL_SCALE = { opus: 1.14, sonnet: 1.0, haiku: 0.88, script: 0.88 };

/** The sample scenario that stands in for a real event stream. */
export function buildScenario(office) {
  const s = [];
  const at = (t, fn) => s.push({ t, fn });
  const ids = (round) => AGENTS.filter(x => x.round === round).map(x => x.id);

  const send = (list, t0, meeting) => list.forEach((id, i) =>
    at(t0 + i * 1.0, () => office.agentEnter(id, meeting)));   // stagger, don't dump the wave at once
  const finish = (list, t0, errors = []) => list.forEach((id, i) =>
    at(t0 + i * 0.6, () => errors.includes(i) ? office.agentError(id) : office.agentFinish(id)));

  at(0.5,  () => office.phase('office open · waiting for a brief'));
  at(2.0,  () => office.phase('Round 1 — Discovery · 7 agents out'));
  const r1 = ids(1);
  send(r1, 2.4, true);
  finish(r1, 17.0, [4]);

  at(22.0, () => office.phase('Round 1 — Synthesis · opportunity matrix + customer panel'));
  const s1 = ids(1.5);
  send(s1, 22.4, false);
  finish(s1, 29.0);

  at(32.0, () => office.phase('Audit · consistency check'));
  const au = ids(9);
  send(au, 32.3, false);
  finish(au, 38.0);

  at(42.0, () => office.phase('Round 2 — Blueprint · 16 agents out'));
  const r2 = ids(2);
  send(r2, 42.4, false);
  finish(r2, 66.0, [7, 13]);

  at(80.0, () => office.phase('Round 3 — Launch · the growth floor'));
  const r3 = ids(3);
  send(r3, 80.4, true);
  finish(r3, 95.0);

  at(106.0, () => office.phase('done · 00-BRIEF.md is ready'));
  at(130.0, () => office.restart());
  return s;
}
