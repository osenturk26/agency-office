import * as T from 'three';
import { AGENTS, LEADS, DEPTS, ROOM, BOSS_Z, MEETING, BREAK, DOOR, COFFEE,
         STATE, STATE_COLOUR, MODEL_SCALE, ON_BREAK, buildScenario } from './roster.js';
import { connectStream } from './stream.js';
import * as F from './furniture.js';
import { buildCharacter, makeLabel } from './agent.js';

/* ═══════════════ scene ═══════════════ */
const canvas = document.getElementById('stage');
const renderer = new T.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.24;

const scene = new T.Scene();
scene.background = new T.Color(0x0b0d12);
scene.fog = new T.Fog(0x0b0d12, 34, 62);

const CENTRE = new T.Vector3(ROOM.x / 2, 1.1, ROOM.z / 2);
const camera = new T.PerspectiveCamera(30, 1, 0.5, 140);
let azimuth = Math.PI * 0.26, elevation = 0.72, distance = 36;
function placeCamera() {
  camera.position.set(
    CENTRE.x + Math.cos(azimuth) * distance * Math.cos(elevation),
    CENTRE.y + Math.sin(elevation) * distance,
    CENTRE.z + Math.sin(azimuth) * distance * Math.cos(elevation));
  camera.lookAt(CENTRE);
}

/* ── lighting ── */
scene.add(new T.HemisphereLight(0xcfe2f5, 0x3b404c, 1.05));
scene.add(new T.AmbientLight(0xffffff, 0.4));
// cool fill from the windows — casts no shadow, just opens up the dark corners
const fill = new T.DirectionalLight(0xcfe4ff, 0.85);
fill.position.set(ROOM.x * 0.4, 7, -12); scene.add(fill);
const fill2 = new T.DirectionalLight(0xffe9cf, 0.5);
fill2.position.set(-8, 6, ROOM.z + 6); scene.add(fill2);
const sun = new T.DirectionalLight(0xfff0dc, 2.0);
sun.position.set(16, 17, -9);
sun.target.position.copy(CENTRE);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -18; sun.shadow.camera.right = 18;
sun.shadow.camera.top = 18;   sun.shadow.camera.bottom = -18;
sun.shadow.camera.near = 1;   sun.shadow.camera.far = 56;
sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.022;
scene.add(sun, sun.target);
[[5, 4], [11, 7], [17, 11]].forEach(([x, z]) => {
  const l = new T.PointLight(0xfff2de, 16, 13, 2);
  l.position.set(x, ROOM.h - 0.3, z); scene.add(l);
});

F.buildRoom(scene, ROOM, DEPTS, DOOR);

/* ═══════════════ layout ═══════════════ */
const desks = [];      // {x,z,rot,dept,taken,fixed}
const permanent = {};  // dept -> the lead's desk

function buildDeskRow(dept) {
  const [x0, z0, x1, z1] = DEPTS[dept].zone;
  const width = x1 - x0, depth = z1 - z0;
  const count = Math.max(1, Math.floor(width / 1.75));
  const rows = depth >= 3.9 ? 2 : 1;   // two rows sit back to back, and need room between them
  const gap = width / count;
  for (let r = 0; r < rows; r++) {
    const zc = rows === 2 ? (r === 0 ? z0 + 0.7 : z1 - 0.6) : z0 + 0.9;
    const rot = r === 0 ? 0 : Math.PI;
    for (let i = 0; i < count; i++) {
      const xc = x0 + gap * (i + 0.5);
      const d = F.desk(1.0);
      d.position.set(xc, 0, zc); d.rotation.y = rot; scene.add(d);
      const seat = { x: xc, z: zc + (rot === 0 ? 0.64 : -0.64) };
      const ch = F.chair(0x2f3440);
      ch.position.set(seat.x, 0, seat.z); ch.rotation.y = rot + Math.PI; scene.add(ch);
      desks.push({ ...seat, rot: rot + Math.PI, dept, taken: false, mesh: d });
    }
  }
}
Object.keys(DEPTS).forEach(buildDeskRow);

// each lead gets a permanent desk
LEADS.forEach(l => {
  const d = desks.find(x => x.dept === l.dept && !x.taken);
  if (d) { d.taken = true; d.fixed = true; permanent[l.dept] = d; }
});

// the boss's office
{
  const d = F.desk(1.18); d.position.set(17.3, 0, 2.4); d.rotation.y = Math.PI * 0.5; scene.add(d);
  const second = F.monitor(0.5); second.position.set(17.3 + 0.02, 0.748, 1.55);
  second.rotation.y = Math.PI * 0.5; scene.add(second);
  const ch = F.chair(0x3c3426); ch.position.set(16.3, 0, 2.4); ch.rotation.y = Math.PI * 0.5; scene.add(ch);
  const cab = F.cabinet(); cab.position.set(18.7, 0, 4.5); cab.rotation.y = Math.PI; scene.add(cab);
  const pl = F.plant(1.15); pl.position.set(18.8, 0, 1.0); scene.add(pl);
  var BOSS_DESK = { x: 16.3, z: 2.4, rot: Math.PI * 0.5 };
}

// the meeting room
const meetingSeats = [];
{
  const cx = (MEETING[0] + MEETING[2]) / 2, cz = (MEETING[1] + MEETING[3]) / 2;
  const table = F.meetingTable(3.6, 1.7); table.position.set(cx, 0, cz); scene.add(table);
  const N = 10;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 + 0.31;
    const px = cx + Math.cos(a) * 2.32, pz = cz + Math.sin(a) * 1.48;
    const ch = F.chair(0x39404f); ch.position.set(px, 0, pz);
    ch.rotation.y = Math.atan2(cx - px, cz - pz); scene.add(ch);
    meetingSeats.push({ x: px, z: pz, rot: ch.rotation.y, taken: false });
  }
  const board = F.whiteboard(); board.position.set(cx, 0, MEETING[1] - 0.55); scene.add(board);
}

// ───── break room: foosball, TV + console, coffee corner ─────
const foosballSpots = [], sofaSpots = [], coffeeSpots = [],
      phoneSpots = [], chatSpots = [];
{
  // foosball table — four players, two a side
  const LX = 15.95, LZ = 12.0;
  const fb = F.foosball(); fb.position.set(LX, 0, LZ); scene.add(fb);
  [[-.37, -.82, 0], [.37, -.82, 0], [-.37, .82, Math.PI], [.37, .82, Math.PI]]
    .forEach(([dx, dz, rot]) => foosballSpots.push({ x: LX + dx, z: LZ + dz, rot, taken: false }));

  // TV corner — sofa opposite, coffee table between
  const TX = 18.0;
  const tv = F.tvCorner(); tv.position.set(TX, 0, 15.35); tv.rotation.y = Math.PI; scene.add(tv);
  const sf = F.sofa(); sf.position.set(TX, 0, 13.35); scene.add(sf);
  const ct = F.coffeeTable(); ct.position.set(TX, 0, 14.35); scene.add(ct);
  [-.62, 0, .62].forEach(dx => sofaSpots.push({ x: TX + dx, z: 13.42, rot: 0, taken: false }));

  // coffee corner
  const counter = new T.Mesh(new T.BoxGeometry(2.3, .9, .6), F.MATERIALS.deskDark);
  counter.position.set(15.5, .45, 15.55);
  counter.castShadow = counter.receiveShadow = true; scene.add(counter);
  const machine = F.coffeeMachine();
  machine.position.set(COFFEE.x, 0, COFFEE.z + .2); machine.rotation.y = Math.PI; scene.add(machine);

  // standing room in front of the counter
  [14.8, 15.5, 16.2].forEach(x => coffeeSpots.push({ x, z: 14.95, rot: 0, taken: false }));

  // corners for looking at a phone
  [[14.6, 12.5, Math.PI * .5], [14.6, 14.5, Math.PI * .5], [19.2, 11.5, -Math.PI * .5]]
    .forEach(([x, z, rot]) => phoneSpots.push({ x, z, rot, taken: false }));

  // chat pairs — the two stand facing each other
  [[{ x: 14.95, z: 12.6, rot: 0 }, { x: 14.95, z: 13.6, rot: Math.PI }],
   [{ x: 17.0, z: 11.2, rot: Math.PI * .5 }, { x: 18.0, z: 11.2, rot: -Math.PI * .5 }]]
    .forEach(([a, b]) => {
      a.taken = b.taken = false; a.partner = b; b.partner = a;
      chatSpots.push(a, b);
    });

  [[14.7, 10.8], [19.2, 10.7]].forEach(([x, z]) => {
    const p = F.plant(); p.position.set(x, 0, z); scene.add(p);
  });
}
// corner plants and cabinets
[[7.1, 5.7], [14.0, 5.7], [7.1, 10.4], [14.0, 10.4]].forEach(([x, z]) => {
  const p = F.plant(0.9); p.position.set(x, 0, z); scene.add(p);
});
[[6.9, 1.4], [13.7, 12.9]].forEach(([x, z]) => {
  const c = F.cabinet(); c.position.set(x, 0, z); scene.add(c);
});

/* ═══════════════ actors ═══════════════ */
const AISLE_X = [7.15, 13.95];
function routeTo(a, b, offset = 0) {
  const mid = (a.x + b.x) / 2;
  const cx = AISLE_X.reduce((p, c) => Math.abs(c - mid) < Math.abs(p - mid) ? c : p)
             + offset;   // don't send everyone down the exact centre of the aisle
  const path = [];
  if (Math.abs(a.x - b.x) > 2.2 || Math.abs(a.z - b.z) > 2.2) {
    path.push({ x: cx, z: a.z }); path.push({ x: cx, z: b.z });
  }
  path.push({ x: b.x, z: b.z });
  return path;
}

/** A per-person exit point, so nobody piles up on the same spot at the door. */
const doorPoint = a => ({ x: DOOR.x, z: DOOR.z + (a.offset || 0) * .6 });

const actors = [];
function makeActor(def, kind) {
  const dept = def.dept;
  const ch = buildCharacter({
    shirt: kind === 'boss' ? 0x8a6a2e : DEPTS[dept].shirt,
    model: def.model || 'sonnet', lead: kind === 'lead', boss: kind === 'boss',
  });
  const hitbox = new T.Mesh(new T.BoxGeometry(0.72, 1.85, 0.72),
    new T.MeshBasicMaterial({ visible: false }));
  hitbox.position.y = 0.92; hitbox.userData.id = def.id; ch.root.add(hitbox);

  const ring = new T.Mesh(new T.RingGeometry(0.38, 0.47, 28),
    new T.MeshBasicMaterial({ color: dept ? DEPTS[dept].colour : 0xFFD54F,
      transparent: true, opacity: .85, side: T.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.015; ring.visible = false; ch.root.add(ring);

  const a = {
    ...def, kind, ch, hitbox, ring, label: null,
    state: kind === 'agent' ? STATE.ABSENT : STATE.BREAK,
    pos: { ...DOOR }, path: [], targetRot: 0, desk: null, seat: null,
    offset: (Math.random() - .5) * 1.3,
    note: '', leaveAt: null,
  };
  ch.root.position.set(a.pos.x, 0, a.pos.z);
  ch.root.visible = kind !== 'agent';
  scene.add(ch.root);
  actors.push(a);
  return a;
}

const boss = makeActor({ id: 'BOSS · orchestrator', dept: null, model: 'opus',
  task: 'reading the brief' }, 'boss');
boss.pos = { ...BOSS_DESK }; boss.ch.root.position.set(BOSS_DESK.x, 0, BOSS_DESK.z);
boss.ch.root.rotation.y = boss.targetRot = BOSS_DESK.rot;
boss.ch.setPose(boss.ch.POSE.SITTING);
boss.state = STATE.WORKING;

LEADS.forEach(l => {
  const a = makeActor({ ...l, model: 'sonnet', task: 'coordinating the department' }, 'lead');
  const d = permanent[l.dept];
  a.pos = { x: d.x, z: d.z }; a.desk = d;
  a.ch.root.position.set(d.x, 0, d.z);
  // without targetRot the smoothing drives it back to 0, turning their back on the desk
  a.ch.root.rotation.y = a.targetRot = d.rot;
  a.ch.setPose(a.ch.POSE.SITTING); a.state = STATE.WORKING;
});

AGENTS.forEach(def => makeActor(def, 'agent'));
const find = id => actors.find(a => a.id === id);

/* ═══════════════ behaviour ═══════════════ */
function walkTo(a, target, then, rot) {
  a.path = routeTo(a.pos, target, a.offset); a.then = then; a.thenRot = rot;
  a.state = STATE.WALKING; a.ch.setPose(a.ch.POSE.WALKING);
  a.ch.root.visible = true;
}
function freeDesk(dept) {
  return desks.find(d => d.dept === dept && !d.taken)
      || desks.find(d => !d.taken && !d.fixed);
}
function freeSeat() { return meetingSeats.find(s => !s.taken); }

const office = {
  phase(text) { phaseText = text; },
  /** Passes the task text from the wave plan to the agent (used on the live stream). */
  assignTask(id, task) { const a = find(id); if (a && task) a.task = task; },
  agentEnter(id, meeting) {
    const a = find(id); if (!a) return;
    a.pos = { x: DOOR.x, z: DOOR.z + (Math.random() - .5) * .7 };
    a.ch.root.position.set(a.pos.x, 0, a.pos.z);
    a.note = a.task; a.leaveAt = null;
    if (meeting) {
      const s = freeSeat();
      if (s) { s.taken = true; a.seat = s; walkTo(a, s, STATE.MEETING, s.rot); return; }
    }
    const d = freeDesk(a.dept);
    if (d) { d.taken = true; a.desk = d; walkTo(a, d, STATE.WORKING, d.rot); }
    else {
      const s = freeSeat();
      if (s) { s.taken = true; a.seat = s; walkTo(a, s, STATE.MEETING, s.rot); }
      else sendOnBreak(a);
    }
  },
  agentFinish(id, note) {
    const a = find(id); if (!a || a.state === STATE.ABSENT) return;
    a.leaveAt = clock + 13 + Math.random() * 12;
    a.waitUntil = clock + .5 + Math.random() * 8;   // nobody bolts from the desk the instant they finish
    a.note = note || 'finished';
  },
  agentError(id) {
    const a = find(id); if (!a) return;
    a.waitUntil = null; releaseSpot(a); a.note = 'tool error · will retry';
    const spot = { x: COFFEE.x - 0.4 + Math.random() * 0.8, z: COFFEE.z - 1.15 };
    walkTo(a, spot, STATE.ERROR, Math.PI);
  },
  restart() {
    actors.filter(a => a.kind === 'agent').forEach(a => {
      releaseSpot(a); a.state = STATE.ABSENT; a.path = [];
      a.ch.root.visible = false; a.leaveAt = null; a.waitUntil = null; a.note = '';
    });
    clock = 0; step = 0;
  },
};
function releaseSpot(a) {
  if (a.desk && !a.desk.fixed) { a.desk.taken = false; a.desk = null; }
  if (a.seat) { a.seat.taken = false; a.seat = null; }
  if (a.spot) { a.spot.taken = false; a.spot = null; }
}

/** Sends a finished agent to the break room. With no activity free it leaves the
 *  building instead — an agent standing around doing nothing is what we don't want. */
function sendOnBreak(a) {
  // not everyone stays for a break; roughly a third head straight out when they finish
  if (Math.random() < .28) {
    a.note = 'leaving'; a.leaveAt = null;
    walkTo(a, doorPoint(a), STATE.LEFT); return;
  }
  const options = [];
  const add = (spot, state, note, weight) => { if (spot) options.push({ spot, state, note, weight }); };
  add(foosballSpots.find(s => !s.taken), STATE.FOOSBALL, 'playing foosball', 4);
  add(sofaSpots.find(s => !s.taken),     STATE.CONSOLE,  'playing on the console', 3);
  add(coffeeSpots.find(s => !s.taken),   STATE.COFFEE,   'coffee break', 2);
  add(phoneSpots.find(s => !s.taken),    STATE.PHONE,    'looking at a phone', 1);
  // prefer joining someone already chatting; open a new corner only if nobody is
  const join = chatSpots.find(s => !s.taken && s.partner.taken);
  if (join) add(join, STATE.CHATTING, 'chatting', 5);
  else add(chatSpots.find(s => !s.taken && !s.partner.taken), STATE.CHATTING, 'chatting', 1);

  if (!options.length) {
    a.note = 'leaving'; a.leaveAt = null;
    walkTo(a, doorPoint(a), STATE.LEFT); return;
  }

  let r = Math.random() * options.reduce((n, x) => n + x.weight, 0), pick = options[0];
  for (const x of options) { r -= x.weight; if (r <= 0) { pick = x; break; } }
  pick.spot.taken = true; a.spot = pick.spot; a.note = pick.note;
  walkTo(a, pick.spot, pick.state, pick.spot.rot);
}

/* ═══════════════ loop ═══════════════ */
let clock = 0, step = 0, playing = true, speed = 1, phaseText = 'office closed';
let live = false;   // once a real event arrives the sample scenario goes quiet
let selected = null, hovered = null;
const scenario = buildScenario(office);

const timer = new T.Clock();
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, timer.getDelta());

  if (playing) {
    clock += dt * speed;
    // The sample scenario does not advance while a live stream is on;
    // if both played at once the office would be lying.
    if (!live) while (step < scenario.length && scenario[step].t <= clock) scenario[step++].fn();
  }

  for (const a of actors) {
    if (playing && a.waitUntil && clock > a.waitUntil) {
      a.waitUntil = null; releaseSpot(a); sendOnBreak(a);
    }

    if (playing && a.state === STATE.WALKING && a.path.length) {
      const t = a.path[0];
      const dx = t.x - a.pos.x, dz = t.z - a.pos.z;
      const d = Math.hypot(dx, dz), v = 1.8 * dt * speed;   // a brisk office walk
      a.targetRot = Math.atan2(dx, dz);
      if (d <= v) {
        a.pos = { ...t }; a.path.shift();
        if (!a.path.length) {
          a.state = a.then || STATE.BREAK;
          if (a.thenRot !== undefined) a.targetRot = a.thenRot;
          a.ch.setPose(
            a.state === STATE.WORKING || a.state === STATE.MEETING ? a.ch.POSE.SITTING
            : a.state === STATE.FOOSBALL ? a.ch.POSE.FOOSBALL
            : a.state === STATE.CONSOLE ? a.ch.POSE.CONSOLE
            : a.state === STATE.COFFEE ? a.ch.POSE.COFFEE
            : a.state === STATE.CHATTING ? a.ch.POSE.CHATTING
            : a.state === STATE.PHONE ? a.ch.POSE.PHONE
            : a.ch.POSE.STANDING);
          if (a.state === STATE.LEFT) a.ch.root.visible = false;
        }
      } else { a.pos.x += dx / d * v; a.pos.z += dz / d * v; }
      a.ch.root.position.set(a.pos.x, 0, a.pos.z);
    } else if (playing && a.kind === 'agent' && ON_BREAK.includes(a.state)) {
      // on a break they play where they are; when their time is up they give up the spot and leave
      if (a.leaveAt && clock > a.leaveAt) {
        releaseSpot(a); a.note = 'leaving'; a.leaveAt = null;
        walkTo(a, doorPoint(a), STATE.LEFT);
      }
    }
    // smooth the turn
    let diff = a.targetRot - a.ch.root.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    a.ch.root.rotation.y += diff * Math.min(1, dt * 9);
    a.ch.update(dt, a.state);
    a.ring.visible = (selected === a.id || hovered === a.id);
    if (a.label) a.label.visible = a.ring.visible;
  }

  // Push walking agents apart — the seated ones never move.
  // The separation is summed as one vector, then capped at 0.9 m/s and scaled by
  // dt. Applied per pair and per frame instead, a wave converging on the meeting
  // table pushes each other faster than they can walk, and the whole crowd stalls
  // in the aisle: walking is 1.8 m/s, so the cap has to stay well under it.
  const SEPARATE = 0.9;
  if (playing) for (const a of actors) {
    if (a.state !== STATE.WALKING || !a.ch.root.visible) continue;
    let px = 0, pz = 0;
    for (const b of actors) {
      if (b === a || b.state !== STATE.WALKING || !b.ch.root.visible) continue;
      const dx = a.pos.x - b.pos.x, dz = a.pos.z - b.pos.z, d2 = dx * dx + dz * dz;
      if (d2 > 1e-4 && d2 < .49) {
        const d = Math.sqrt(d2);
        px += dx / d * (.7 - d); pz += dz / d * (.7 - d);
      }
    }
    const mag = Math.hypot(px, pz);
    if (mag > 1e-6) {
      const nudge = Math.min(mag, SEPARATE) * dt * speed;
      a.pos.x += px / mag * nudge; a.pos.z += pz / mag * nudge;
      a.ch.root.position.set(a.pos.x, 0, a.pos.z);
    }
  }

  renderer.render(scene, camera);
  updateHud();
}

/* ═══════════════ interaction ═══════════════ */
const ray = new T.Raycaster(), pointer = new T.Vector2();
function pickAt(ev) {
  const r = canvas.getBoundingClientRect();
  pointer.set(((ev.clientX - r.left) / r.width) * 2 - 1,
              -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(pointer, camera);
  const boxes = actors.filter(a => a.ch.root.visible).map(a => a.hitbox);
  const hits = ray.intersectObjects(boxes, false);
  return hits.length ? hits[0].object.userData.id : null;
}
let dragging = false, lastX = 0, lastY = 0;
canvas.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; lastY = e.clientY; });
addEventListener('pointerup', e => {
  if (dragging && Math.hypot(e.clientX - lastX, e.clientY - lastY) < 4) {
    const id = pickAt(e); if (id) select(id);
  }
  dragging = false;
});
addEventListener('pointermove', e => {
  if (dragging) {
    azimuth -= (e.clientX - lastX) * 0.006;
    elevation = Math.max(0.22, Math.min(1.32, elevation + (e.clientY - lastY) * 0.004));
    lastX = e.clientX; lastY = e.clientY; placeCamera();
  } else {
    hovered = pickAt(e);
    canvas.style.cursor = hovered ? 'pointer' : 'grab';
  }
});
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  distance = Math.max(9, Math.min(46, distance + e.deltaY * 0.02)); placeCamera();
}, { passive: false });

function select(id) {
  selected = id;
  const a = find(id); if (!a) return;
  actors.forEach(x => { if (x.label) { x.ch.root.remove(x.label); x.label = null; } });
  const colour = a.dept ? DEPTS[a.dept].colour : 0xFFD54F;
  const lbl = makeLabel(a.id, a.note || a.task, colour);
  lbl.position.y = 2.42; a.ch.root.add(lbl); a.label = lbl;
  document.querySelectorAll('.row').forEach(r => r.classList.toggle('open', r.id === 'r-' + id));
  const dept = a.dept ? DEPTS[a.dept].name : 'management';
  const hex = n => '#' + n.toString(16).padStart(6, '0');
  document.getElementById('detail').innerHTML =
    `<h4 style="color:${hex(colour)}">${a.id}</h4>
     <div><span class="k">department</span>${dept}</div>
     <div><span class="k">model</span>${a.model === 'script'
       ? '<span style="color:#6c7488">no model — deterministic script</span>'
       : a.model + ' <span style="color:#6c7488">· desk ' + MODEL_SCALE[a.model] + '×</span>'}</div>
     <div><span class="k">desk</span>${a.kind === 'agent' ? 'none (hot-desk)' : 'permanent desk'}</div>
     <div><span class="k">state</span><span style="color:${hex(STATE_COLOUR[a.state] || 0x888888)}">${a.state}</span></div>
     <div><span class="k">task</span>${a.note || a.task}</div>`;
}

/* ═══════════════ HUD ═══════════════ */
const $ = id => document.getElementById(id);
function buildRoster() {
  const el = $('roster');
  AGENTS.forEach(a => {
    const row = document.createElement('div');
    row.className = 'row'; row.id = 'r-' + a.id;
    row.innerHTML = `<i class="dot d"></i>
      <span class="name" style="color:#${DEPTS[a.dept].colour.toString(16).padStart(6, '0')}">${a.id}</span>
      <span class="badge">${a.model}</span><span class="st">—</span>`;
    row.onclick = () => select(a.id);
    el.appendChild(row);
  });
}
let lastHud = 0;
function updateHud() {
  if (performance.now() - lastHud < 120) return;
  lastHud = performance.now();
  let working = 0, meeting = 0, onBreak = 0, errors = 0;
  for (const a of actors) {
    if (a.kind !== 'agent') continue;
    // A walking agent counts as where it is headed: one walking to a desk is
    // "working", one walking to the foosball table is "on a break". Without this
    // everybody in transit showed up as on a break.
    const d = a.state === STATE.WALKING ? (a.then || a.state) : a.state;
    if (d === STATE.WORKING) working++;
    else if (d === STATE.MEETING) meeting++;
    else if (d === STATE.ERROR) errors++;
    else if (ON_BREAK.includes(d)) onBreak++;
    const row = $('r-' + a.id); if (!row) continue;
    row.querySelector('.d').style.background =
      '#' + (STATE_COLOUR[a.state] || 0x3a4052).toString(16).padStart(6, '0');
    row.querySelector('.st').textContent = a.state === STATE.ABSENT ? '—' : a.state;
    row.classList.toggle('faded', a.state === STATE.ABSENT || a.state === STATE.LEFT);
  }
  $('c-working').textContent = working; $('c-meeting').textContent = meeting;
  $('c-break').textContent = onBreak; $('c-error').textContent = errors;
  $('phase').textContent = phaseText;
  $('clock').textContent = String(Math.floor(clock / 60)).padStart(2, '0') + ':' +
                           String(Math.floor(clock % 60)).padStart(2, '0');
}

$('play').onclick = () => { playing = !playing; $('play').textContent = playing ? '⏸ Pause' : '▶ Play'; };
$('speed').onclick = () => { speed = speed === 1 ? 2 : speed === 2 ? 4 : 1; $('speed').textContent = 'Speed ×' + speed; };
$('skip').onclick = () => { const n = scenario.find(s => s.t > clock + 1.5); if (n) clock = n.t - 0.3; };

// ── live event stream ──
connectStream(office, {
  goLive() {
    if (live) return;
    live = true;
    office.restart();                // clear out whatever the sample scenario left standing
    $('skip').disabled = true;       // fast-forwarding a live stream means nothing
    $('skip').title = 'disabled on a live stream';
  },
  setStatus(text) { $('statusline').textContent = text; },
});
$('reset').onclick = () => office.restart();

function resize() {
  const r = canvas.parentElement.getBoundingClientRect();
  renderer.setSize(r.width, r.height, false);
  camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

buildRoster(); resize(); placeCamera(); loop();
