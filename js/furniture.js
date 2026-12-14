// Procedural office furniture — no third-party assets, everything is built in code.
// Dimensions are in metres and real: a desk is 1.45×0.72×0.73 m, a person 1.75 m.
import * as T from 'three';

/* ───────────────── shared materials ───────────────── */
const M = {
  carpet:     new T.MeshStandardMaterial({ color: 0x3e4352, roughness: .96 }),
  carpetDark: new T.MeshStandardMaterial({ color: 0x343846, roughness: .97 }),
  wall:       new T.MeshStandardMaterial({ color: 0xd9dbe2, roughness: .92 }),
  skirting:   new T.MeshStandardMaterial({ color: 0x9aa0ad, roughness: .7 }),
  deskTop:    new T.MeshStandardMaterial({ color: 0xc9a882, roughness: .55 }),
  deskDark:   new T.MeshStandardMaterial({ color: 0x4a4f5c, roughness: .6, metalness: .25 }),
  metal:      new T.MeshStandardMaterial({ color: 0x8e949f, roughness: .35, metalness: .85 }),
  metalDark:  new T.MeshStandardMaterial({ color: 0x33373f, roughness: .45, metalness: .6 }),
  plastic:    new T.MeshStandardMaterial({ color: 0x23262d, roughness: .62 }),
  fabric:     new T.MeshStandardMaterial({ color: 0x2f3440, roughness: .95 }),
  white:      new T.MeshStandardMaterial({ color: 0xf2f4f7, roughness: .5 }),
  paper:      new T.MeshStandardMaterial({ color: 0xfafafa, roughness: .9 }),
  glass:      new T.MeshPhysicalMaterial({ color: 0xbcd8e6, transmission: .9, opacity: .3,
                transparent: true, roughness: .08, thickness: .02, metalness: 0 }),
  pot:        new T.MeshStandardMaterial({ color: 0xa5674a, roughness: .85 }),
  soil:       new T.MeshStandardMaterial({ color: 0x3a2d22, roughness: 1 }),
  leaf:       new T.MeshStandardMaterial({ color: 0x4e8f5f, roughness: .78, side: T.DoubleSide }),
  leaf2:      new T.MeshStandardMaterial({ color: 0x3f7a4e, roughness: .8, side: T.DoubleSide }),
  ceilingLed: new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4e0, emissiveIntensity: 1.5 }),
  coffee:     new T.MeshStandardMaterial({ color: 0x2b2024, roughness: .5, metalness: .3 }),
  wood:       new T.MeshStandardMaterial({ color: 0x8a6240, roughness: .7 }),
};

/* ───────────────── screen textures ───────────────── */
function screenTexture(kind) {
  const c = document.createElement('canvas'); c.width = 320; c.height = 200;
  const x = c.getContext('2d');
  x.fillStyle = '#10131a'; x.fillRect(0, 0, 320, 200);
  if (kind === 0) {                                  // terminal
    x.font = '11px monospace';
    for (let i = 0; i < 14; i++) {
      x.fillStyle = i % 5 === 0 ? '#5BC98B' : '#7f8898';
      x.fillText('›'.repeat(i % 2 ? 1 : 2), 10, 18 + i * 13);
      x.fillStyle = ['#8fb4d9', '#c7cfdd', '#5BC98B', '#d9a05b'][i % 4];
      x.fillRect(22, 11 + i * 13, 40 + ((i * 53) % 200), 6);
    }
  } else if (kind === 1) {                           // chart
    x.fillStyle = '#171b24'; x.fillRect(8, 8, 304, 184);
    x.strokeStyle = '#2b3240'; for (let i = 1; i < 5; i++) {
      x.beginPath(); x.moveTo(16, 24 + i * 32); x.lineTo(304, 24 + i * 32); x.stroke();
    }
    const bars = [40, 85, 60, 120, 95, 140, 110];
    bars.forEach((b, i) => { x.fillStyle = '#4FC3F7'; x.fillRect(28 + i * 40, 176 - b, 24, b); });
  } else if (kind === 2) {                           // table
    for (let r = 0; r < 9; r++) for (let col = 0; col < 5; col++) {
      x.fillStyle = r === 0 ? '#2b3240' : (r % 2 ? '#161a22' : '#1b2029');
      x.fillRect(8 + col * 61, 8 + r * 21, 59, 19);
      if (r > 0) { x.fillStyle = '#6f7889'; x.fillRect(14 + col * 61, 15 + r * 21, 20 + ((r * col * 7) % 26), 5); }
    }
  } else {                                           // document
    x.fillStyle = '#f6f7f9'; x.fillRect(40, 6, 240, 188);
    x.fillStyle = '#2b3240'; x.fillRect(56, 22, 120, 9);
    x.fillStyle = '#aeb6c4';
    for (let i = 0; i < 11; i++) x.fillRect(56, 44 + i * 13, 170 - ((i * 31) % 70), 5);
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
const SCREENS = [0, 1, 2, 3].map(i => new T.MeshStandardMaterial({
  map: screenTexture(i), emissiveMap: screenTexture(i), emissive: 0xffffff,
  emissiveIntensity: .85, roughness: .25,
}));

/* ───────────────── carpet texture ───────────────── */
function carpetTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#3e4352'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9000; i++) {
    x.fillStyle = `rgba(${150 + Math.random() * 60},${155 + Math.random() * 60},${175 + Math.random() * 60},${Math.random() * .08})`;
    x.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(14, 10);
  t.colorSpace = T.SRGBColorSpace; return t;
}

/* ───────────────── parts ───────────────── */
const box = (w, h, d, m) => new T.Mesh(new T.BoxGeometry(w, h, d), m);
const cyl = (r1, r2, h, m, s = 16) => new T.Mesh(new T.CylinderGeometry(r1, r2, h, s), m);

/** Monitor: foot, neck, panel, bezel and a glowing screen. */
export function monitor(width = .56) {
  const g = new T.Group();
  const foot = cyl(.11, .13, .018, M.metalDark, 24); foot.position.y = .009; g.add(foot);
  const neck = box(.045, .19, .035, M.metalDark); neck.position.y = .11; g.add(neck);
  const h = width * .6;
  const panel = box(width, h, .022, M.plastic); panel.position.set(0, .2 + h / 2, 0); g.add(panel);
  const screen = new T.Mesh(new T.PlaneGeometry(width - .035, h - .035), SCREENS[(Math.random() * 4) | 0]);
  screen.position.set(0, .2 + h / 2, .013); g.add(screen);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/** Keyboard + mouse + mug + a stack of paper. */
export function deskClutter() {
  const g = new T.Group();
  const kb = box(.42, .016, .14, M.plastic); kb.position.set(0, .008, .22); g.add(kb);
  const keys = box(.38, .004, .11, new T.MeshStandardMaterial({ color: 0x3a3f49, roughness: .8 }));
  keys.position.set(0, .018, .22); g.add(keys);
  const mouse = box(.055, .025, .09, M.plastic); mouse.position.set(.31, .013, .22); g.add(mouse);

  const mug = cyl(.038, .034, .095, M.white, 18); mug.position.set(-.36, .048, .16); g.add(mug);
  const handle = new T.Mesh(new T.TorusGeometry(.028, .007, 8, 14), M.white);
  handle.position.set(-.408, .055, .16); handle.rotation.y = Math.PI / 2; g.add(handle);

  for (let i = 0; i < 3; i++) {
    const sheet = box(.21, .004, .29, M.paper);
    sheet.position.set(.42, .003 + i * .005, -.02);
    sheet.rotation.y = (Math.random() - .5) * .18; g.add(sheet);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/** A work desk — `scale` comes from the size of the model sitting at it. */
export function desk(scale = 1) {
  const g = new T.Group();
  const w = 1.45 * scale, d = .72, h = .73;
  const top = box(w, .035, d, M.deskTop); top.position.y = h; g.add(top);
  const edge = box(w + .01, .012, d + .01, M.deskDark); edge.position.y = h - .024; g.add(edge);
  [-1, 1].forEach(s => {
    const leg = box(.05, h - .04, d - .08, M.metal);
    leg.position.set(s * (w / 2 - .07), (h - .04) / 2, 0); g.add(leg);
    const foot = box(.09, .022, d - .04, M.metalDark);
    foot.position.set(s * (w / 2 - .07), .011, 0); g.add(foot);
  });
  const tray = box(w - .3, .07, .12, M.metalDark); tray.position.set(0, h - .16, -d / 2 + .1); g.add(tray);
  const mon = monitor(.56 * Math.min(scale, 1.08)); mon.position.y = h + .018; g.add(mon);
  const clutter = deskClutter(); clutter.position.y = h + .018; g.add(clutter);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/** Office chair: seat, back, armrests, column, 5 feet, castors. */
export function chair(colour = 0x2f3440) {
  const g = new T.Group();
  const fab = new T.MeshStandardMaterial({ color: colour, roughness: .94 });
  const seat = box(.46, .09, .44, fab); seat.position.y = .45; g.add(seat);
  const back = box(.44, .52, .075, fab); back.position.set(0, .74, -.2);
  back.rotation.x = -.14; g.add(back);
  [-1, 1].forEach(s => {
    const arm = box(.045, .02, .3, M.plastic); arm.position.set(s * .25, .6, -.02); g.add(arm);
    const post = box(.035, .14, .04, M.plastic); post.position.set(s * .25, .53, .06); g.add(post);
  });
  const column = cyl(.035, .045, .33, M.metal, 12); column.position.y = .265; g.add(column);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const foot = box(.3, .028, .055, M.metalDark);
    foot.position.set(Math.cos(a) * .15, .09, Math.sin(a) * .15);
    foot.rotation.y = -a; g.add(foot);
    const castor = new T.Mesh(new T.SphereGeometry(.032, 10, 8), M.plastic);
    castor.position.set(Math.cos(a) * .29, .034, Math.sin(a) * .29); g.add(castor);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/** Potted plant — pot plus splayed leaves. */
export function plant(scale = 1) {
  const g = new T.Group();
  const p = cyl(.19, .15, .34, M.pot, 18); p.position.y = .17; g.add(p);
  const s = cyl(.17, .17, .03, M.soil, 18); s.position.y = .34; g.add(s);
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + Math.random() * .4;
    const len = .42 + Math.random() * .4;
    const leaf = new T.Mesh(new T.PlaneGeometry(.16, len), i % 2 ? M.leaf : M.leaf2);
    leaf.position.set(Math.cos(a) * .1, .36 + len / 2, Math.sin(a) * .1);
    leaf.rotation.set((Math.random() * .5) - .1, a, Math.cos(a) * .42);
    g.add(leaf);
  }
  g.scale.setScalar(scale);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/** Coffee machine + cups. */
export function coffeeMachine() {
  const g = new T.Group();
  const body = box(.42, .62, .4, M.coffee); body.position.y = .31; g.add(body);
  const top = box(.44, .06, .42, M.metalDark); top.position.y = .64; g.add(top);
  const display = new T.Mesh(new T.PlaneGeometry(.17, .09),
    new T.MeshStandardMaterial({ color: 0x1a2a22, emissive: 0x2f8f5f, emissiveIntensity: .8 }));
  display.position.set(0, .5, .201); g.add(display);
  const spoutBay = box(.3, .2, .16, M.metalDark); spoutBay.position.set(0, .14, .14); g.add(spoutBay);
  const drip = box(.3, .02, .2, M.metal); drip.position.set(0, .05, .14); g.add(drip);
  [-.07, .07].forEach(x => {
    const cup = cyl(.035, .028, .07, M.white, 14); cup.position.set(x, .095, .14); g.add(cup);
  });
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/** Filing cabinet. */
export function cabinet() {
  const g = new T.Group();
  const body = box(.46, 1.05, .5, M.deskDark); body.position.y = .525; g.add(body);
  for (let i = 0; i < 3; i++) {
    const front = box(.42, .3, .012, new T.MeshStandardMaterial({ color: 0x565c69, roughness: .6 }));
    front.position.set(0, .2 + i * .33, .253); g.add(front);
    const pull = box(.14, .022, .02, M.metal); pull.position.set(0, .2 + i * .33, .265); g.add(pull);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/** Whiteboard — with scribbles on it. */
export function whiteboard() {
  const g = new T.Group();
  const frame = box(2.1, 1.2, .05, M.metal); frame.position.y = 1.55; g.add(frame);
  const c = document.createElement('canvas'); c.width = 420; c.height = 240;
  const x = c.getContext('2d'); x.fillStyle = '#fbfcfd'; x.fillRect(0, 0, 420, 240);
  x.lineWidth = 3; x.strokeStyle = '#3b6fb5';
  x.strokeRect(30, 30, 110, 60); x.strokeRect(170, 30, 110, 60); x.strokeRect(100, 140, 110, 60);
  x.beginPath(); x.moveTo(85, 90); x.lineTo(150, 140); x.moveTo(225, 90); x.lineTo(170, 140); x.stroke();
  x.strokeStyle = '#c0504d'; x.beginPath(); x.moveTo(300, 150); x.lineTo(390, 110); x.stroke();
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
  const face = new T.Mesh(new T.PlaneGeometry(2, 1.1),
    new T.MeshStandardMaterial({ map: tex, roughness: .3 }));
  face.position.set(0, 1.55, .027); g.add(face);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/** Meeting table, with laptops and glasses on it. */
export function meetingTable(w = 3.4, d = 1.6) {
  const g = new T.Group();
  const top = new T.Mesh(new T.CylinderGeometry(1, 1, .055, 36), M.wood);
  top.scale.set(w / 2, 1, d / 2); top.position.y = .74; g.add(top);
  const edge = new T.Mesh(new T.CylinderGeometry(1, 1, .02, 36), M.deskDark);
  edge.scale.set(w / 2 + .01, 1, d / 2 + .01); edge.position.y = .712; g.add(edge);
  const column = cyl(.1, .14, .7, M.metalDark, 16); column.position.y = .35; g.add(column);
  const foot = new T.Mesh(new T.CylinderGeometry(.55, .55, .035, 24), M.metalDark);
  foot.scale.set(1, 1, .6); foot.position.y = .017; g.add(foot);
  // on the table: laptops
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + .4;
    const base = box(.33, .015, .23, M.metal);
    base.position.set(Math.cos(a) * w * .3, .775, Math.sin(a) * d * .3); base.rotation.y = -a; g.add(base);
    const lid = box(.33, .22, .012, M.plastic);
    lid.position.set(Math.cos(a) * w * .3, .885, Math.sin(a) * d * .3 - .1);
    lid.rotation.set(-.25, -a, 0); g.add(lid);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/** Lounge sofa. */
export function sofa() {
  const g = new T.Group();
  const fab = new T.MeshStandardMaterial({ color: 0x47506b, roughness: .95 });
  const seat = box(1.9, .34, .82, fab); seat.position.y = .3; g.add(seat);
  const back = box(1.9, .5, .2, fab); back.position.set(0, .62, -.31); g.add(back);
  [-1, 1].forEach(s => { const arm = box(.2, .42, .82, fab); arm.position.set(s * .85, .5, 0); g.add(arm); });
  for (let i = -1; i <= 1; i += 2) {
    const cushion = box(.5, .12, .5, new T.MeshStandardMaterial({ color: 0x8a93b5, roughness: .9 }));
    cushion.position.set(i * .42, .52, .05); cushion.rotation.y = i * .2; g.add(cushion);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/* ───────────────── break room ───────────────── */

function foosballPitch() {
  const c = document.createElement('canvas'); c.width = 400; c.height = 220;
  const x = c.getContext('2d');
  x.fillStyle = '#1f7a46'; x.fillRect(0, 0, 400, 220);
  x.strokeStyle = '#eef4f0'; x.lineWidth = 4;
  x.strokeRect(10, 10, 380, 200);
  x.beginPath(); x.moveTo(200, 10); x.lineTo(200, 210); x.stroke();
  x.beginPath(); x.arc(200, 110, 44, 0, 6.28); x.stroke();
  x.strokeRect(10, 60, 54, 100); x.strokeRect(336, 60, 54, 100);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

/** Foosball table — pitch, 8 rods, player figures, handles, score counters. */
export function foosball() {
  const g = new T.Group();
  const W = 1.44, D = .78, H = .76;
  const mRed    = new T.MeshStandardMaterial({ color: 0xc0392b, roughness: .5 });
  const mBlue   = new T.MeshStandardMaterial({ color: 0x2b6cb0, roughness: .5 });
  const mChrome = new T.MeshStandardMaterial({ color: 0xb9bec7, roughness: .22, metalness: .9 });

  const body = box(W, .22, D, M.wood); body.position.y = H + .11; g.add(body);
  const pitch = new T.Mesh(new T.PlaneGeometry(W - .12, D - .1),
    new T.MeshStandardMaterial({ map: foosballPitch(), roughness: .72 }));
  pitch.rotation.x = -Math.PI / 2; pitch.position.y = H + .221; g.add(pitch);

  [-1, 1].forEach(s => {
    const side = box(.055, .11, D, M.wood); side.position.set(s * (W / 2 - .025), H + .27, 0); g.add(side);
    const end = box(W, .11, .055, M.wood); end.position.set(0, H + .27, s * (D / 2 - .025)); g.add(end);
  });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const leg = box(.1, H, .1, M.metalDark);
    leg.position.set(sx * (W / 2 - .13), H / 2, sz * (D / 2 - .12)); g.add(leg);
  });

  // 8 rods: alternating red/blue, with player figures on them
  for (let i = 0; i < 8; i++) {
    const px = -W / 2 + .2 + i * ((W - .4) / 7);
    const rod = cyl(.016, .016, D + .56, mChrome, 10);
    rod.rotation.x = Math.PI / 2; rod.position.set(px, H + .3, 0); g.add(rod);
    [-1, 1].forEach(s => {
      const grip = cyl(.028, .028, .1, M.plastic, 10);
      grip.rotation.x = Math.PI / 2; grip.position.set(px, H + .3, s * (D / 2 + .23)); g.add(grip);
    });
    const colour = i % 2 ? mBlue : mRed;
    const count = (i === 0 || i === 7) ? 1 : (i === 1 || i === 6 ? 2 : 3);
    for (let f = 0; f < count; f++) {
      const pz = (f - (count - 1) / 2) * (D / (count + .6));
      const torso = box(.035, .085, .05, colour); torso.position.set(px, H + .265, pz); g.add(torso);
      const legs = box(.028, .06, .07, colour); legs.position.set(px, H + .232, pz); g.add(legs);
      const head = new T.Mesh(new T.SphereGeometry(.023, 10, 8), M.white);
      head.position.set(px, H + .322, pz); g.add(head);
    }
  }
  // score counters
  [-1, 1].forEach(s => {
    const housing = box(.2, .07, .03, M.metalDark);
    housing.position.set(s * .42, H + .34, D / 2 + .03); g.add(housing);
    for (let i = 0; i < 3; i++) {
      const bead = cyl(.018, .018, .028, M.white, 10);
      bead.rotation.x = Math.PI / 2; bead.position.set(s * .42 - .05 + i * .05, H + .34, D / 2 + .05); g.add(bead);
    }
  });
  // the ball
  const ball = new T.Mesh(new T.SphereGeometry(.018, 12, 10),
    new T.MeshStandardMaterial({ color: 0xf2f2f2, roughness: .4 }));
  ball.position.set(.12, H + .24, -.1); g.add(ball);

  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

function gameScreen() {
  const c = document.createElement('canvas'); c.width = 480; c.height = 270;
  const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 270);
  gr.addColorStop(0, '#1b2b5e'); gr.addColorStop(.55, '#3d2a6b'); gr.addColorStop(1, '#101425');
  x.fillStyle = gr; x.fillRect(0, 0, 480, 270);
  x.fillStyle = '#2a3a1d'; x.fillRect(0, 196, 480, 74);          // ground
  x.strokeStyle = '#5a7a3a'; x.lineWidth = 2;
  for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(i * 60, 200); x.lineTo(i * 60 - 70, 270); x.stroke(); }
  x.fillStyle = '#0d1020';                                        // hills
  x.beginPath(); x.moveTo(0, 196); x.lineTo(90, 128); x.lineTo(180, 196); x.fill();
  x.beginPath(); x.moveTo(150, 196); x.lineTo(260, 112); x.lineTo(370, 196); x.fill();
  x.fillStyle = '#ffd166'; x.beginPath(); x.arc(390, 72, 26, 0, 6.28); x.fill();
  x.fillStyle = '#e8ecf5'; x.font = 'bold 20px system-ui';        // HUD
  x.fillText('P1  128 450', 18, 32);
  x.fillStyle = '#5BC98B'; x.fillRect(18, 44, 150, 10);
  x.fillStyle = '#E5635F'; x.fillRect(312, 44, 150, 10);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

/** Wall-mounted TV + media unit + games console + controllers. */
export function tvCorner() {
  const g = new T.Group();
  const unit = box(1.9, .46, .44, M.deskDark); unit.position.y = .23; g.add(unit);
  for (let i = -1; i <= 1; i += 2) {
    const front = box(.82, .34, .015, new T.MeshStandardMaterial({ color: 0x565c69, roughness: .6 }));
    front.position.set(i * .46, .23, .223); g.add(front);
    const pull = box(.2, .018, .02, M.metal); pull.position.set(i * .46, .23, .236); g.add(pull);
  }
  // console + light strip
  const console_ = box(.34, .07, .26, M.plastic); console_.position.set(.56, .5, 0); g.add(console_);
  const strip = box(.34, .012, .02, new T.MeshStandardMaterial({
    color: 0x3aa0ff, emissive: 0x3aa0ff, emissiveIntensity: 2.2 }));
  strip.position.set(.56, .5, .13); g.add(strip);
  // controllers
  [-.2, -.02].forEach((x, i) => {
    const pad = box(.14, .035, .09, M.plastic); pad.position.set(x, .485, .06);
    pad.rotation.y = i ? .3 : -.2; g.add(pad);
    const stick = new T.Mesh(new T.SphereGeometry(.014, 8, 6), M.metalDark);
    stick.position.set(x + .03, .505, .06); g.add(stick);
  });
  // TV
  const foot = box(.3, .05, .22, M.metalDark); foot.position.set(0, .485, 0); g.add(foot);
  const neck = box(.09, .22, .05, M.metalDark); neck.position.set(0, .6, 0); g.add(neck);
  const panel = box(1.62, .94, .045, M.plastic); panel.position.set(0, 1.18, 0); g.add(panel);
  const screen = new T.Mesh(new T.PlaneGeometry(1.56, .88),
    new T.MeshStandardMaterial({ map: gameScreen(), emissiveMap: gameScreen(),
      emissive: 0xffffff, emissiveIntensity: 1.15, roughness: .22 }));
  screen.position.set(0, 1.18, .025); g.add(screen);
  const glow = new T.PointLight(0x7aa8ff, 5, 5.5, 2); glow.position.set(0, 1.2, .9); g.add(glow);

  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/** Coffee table — mugs and a magazine on it. */
export function coffeeTable() {
  const g = new T.Group();
  const top = box(1.0, .05, .52, M.wood); top.position.y = .42; g.add(top);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const leg = cyl(.022, .022, .42, M.metalDark, 10);
    leg.position.set(sx * .42, .21, sz * .19); g.add(leg);
  });
  const magazine = box(.24, .01, .32, M.paper); magazine.position.set(-.2, .45, 0);
  magazine.rotation.y = .22; g.add(magazine);
  [[.22, .06], [.34, -.1]].forEach(([x, z]) => {
    const mug = cyl(.036, .032, .09, M.white, 14); mug.position.set(x, .49, z); g.add(mug);
  });
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

function exitTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 96;
  const x = c.getContext('2d');
  x.fillStyle = '#0d241a'; x.fillRect(0, 0, 256, 96);
  x.fillStyle = '#48e08a'; x.font = 'bold 54px system-ui';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('EXIT', 128, 52);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

const DOOR_GLASS = new T.MeshPhysicalMaterial({
  color: 0xdce9f2, transmission: .94, opacity: .45, transparent: true,
  roughness: .05, thickness: .01, ior: 1.2, metalness: 0 });

/** Double glass office door; the left leaf stands open into the room. */
export function door(w = 1.5, h = 2.2) {
  const g = new T.Group();

  // frame
  [-1, 1].forEach(sx => {
    const post = box(.09, h + .1, .18, M.metal);
    post.position.set(sx * (w / 2 + .045), (h + .1) / 2, 0); g.add(post);
  });
  const head = box(w + .18, .1, .18, M.metal);
  head.position.set(0, h + .05, 0); g.add(head);

  // threshold
  const sill = box(w + .18, .015, .2, M.metalDark); sill.position.y = .0075; g.add(sill);

  const leaf = (sx, angle) => {
    const root = new T.Group();
    root.position.set(sx * (w / 2 - .015), 0, 0);
    root.rotation.y = sx * angle;                  // opens inward
    const lw = w / 2 - .035, inward = -sx;         // the leaf reaches inward from its hinge
    const rail = (width, height, px, py) => {
      const b = box(width, height, .055, M.metal); b.position.set(px, py, 0); root.add(b);
    };
    rail(.055, h, inward * .028, h / 2);           // hinge side
    rail(.055, h, inward * (lw - .028), h / 2);    // handle side
    [.035, h - .035].forEach(py => rail(lw, .07, inward * lw / 2, py));
    const pane = new T.Mesh(new T.BoxGeometry(lw - .11, h - .16, .014), DOOR_GLASS);
    pane.position.set(inward * lw / 2, h / 2, 0); root.add(pane);
    const bar = cyl(.017, .017, .36, M.metal, 10);
    bar.position.set(inward * (lw - .1), 1.06, .055); root.add(bar);
    const bar2 = bar.clone(); bar2.position.z = -.055; root.add(bar2);
    return root;
  };
  g.add(leaf(-1, .66));   // left leaf stands open
  g.add(leaf(1, .05));

  g.traverse(o => {
    if (o.isMesh && o.material !== DOOR_GLASS) { o.castShadow = true; o.receiveShadow = true; }
  });
  return g;
}

/* ───────────────── the room ───────────────── */
export function buildRoom(scene, ROOM, zones, doorAt) {
  const root = new T.Group();

  const floor = new T.Mesh(new T.PlaneGeometry(ROOM.x, ROOM.z),
    new T.MeshStandardMaterial({ map: carpetTexture(), roughness: .97 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(ROOM.x / 2, 0, ROOM.z / 2);
  floor.receiveShadow = true; root.add(floor);

  // department rugs — 1 mm above the floor
  for (const k in zones) {
    const z = zones[k], [x0, z0, x1, z1] = z.zone;
    const rug = new T.Mesh(new T.PlaneGeometry(x1 - x0 + .5, z1 - z0 + .5),
      new T.MeshStandardMaterial({ color: z.colour, roughness: .98, transparent: true, opacity: .2 }));
    rug.rotation.x = -Math.PI / 2;
    rug.position.set((x0 + x1) / 2, .004, (z0 + z1) / 2);
    rug.receiveShadow = true; root.add(rug);
  }

  // walls (the two back walls) + skirting
  const buildWall = (w, x, z, ry) => {
    const wall = box(w, ROOM.h, .14, M.wall);
    wall.position.set(x, ROOM.h / 2, z); wall.rotation.y = ry;
    wall.receiveShadow = true; root.add(wall);
    const skirt = box(w, .1, .17, M.skirting);
    skirt.position.set(x, .05, z); skirt.rotation.y = ry; root.add(skirt);
  };
  buildWall(ROOM.x, ROOM.x / 2, -.07, 0);

  // the left wall is two pieces so the door gap stays open, with a lintel above it
  const DW = 1.5, DH = 2.2, DZ = doorAt.z;
  buildWall(DZ - DW / 2, -.07, (DZ - DW / 2) / 2, Math.PI / 2);
  buildWall(ROOM.z - DZ - DW / 2, -.07, (DZ + DW / 2 + ROOM.z) / 2, Math.PI / 2);
  const lintel = box(DW, ROOM.h - DH, .14, M.wall);
  lintel.position.set(-.07, (ROOM.h + DH) / 2, DZ);
  lintel.rotation.y = Math.PI / 2; lintel.receiveShadow = true; root.add(lintel);

  const d = door(DW, DH);
  d.position.set(-.07, 0, DZ); d.rotation.y = Math.PI / 2; root.add(d);

  // outside the door: a lit corridor rather than a black void behind the glass
  const corridorWall = box(.12, 2.8, 3.4, new T.MeshStandardMaterial({
    color: 0xc2cad6, emissive: 0x97a2b2, emissiveIntensity: .5, roughness: .92 }));
  corridorWall.position.set(-1.7, 1.4, DZ); root.add(corridorWall);
  const corridorFloor = new T.Mesh(new T.PlaneGeometry(1.7, 3.4),
    new T.MeshStandardMaterial({ color: 0x79808d, roughness: .96 }));
  corridorFloor.rotation.x = -Math.PI / 2;
  corridorFloor.position.set(-.85, .003, DZ); root.add(corridorFloor);
  const corridorLight = new T.PointLight(0xe4ecf7, 7, 7.5, 2);
  corridorLight.position.set(-.95, 2.3, DZ); root.add(corridorLight);

  // exit sign
  const signBox = box(.52, .21, .05, M.metalDark);
  signBox.position.set(.04, 2.46, DZ); signBox.rotation.y = Math.PI / 2; root.add(signBox);
  const signFace = new T.Mesh(new T.PlaneGeometry(.46, .17),
    new T.MeshStandardMaterial({ map: exitTexture(), emissiveMap: exitTexture(),
      emissive: 0xffffff, emissiveIntensity: 1.5 }));
  signFace.position.set(.067, 2.46, DZ); signFace.rotation.y = Math.PI / 2; root.add(signFace);

  // doormat
  const mat = new T.Mesh(new T.PlaneGeometry(1.5, 1.0),
    new T.MeshStandardMaterial({ color: 0x2b303b, roughness: .99 }));
  mat.rotation.x = -Math.PI / 2; mat.position.set(.75, .006, DZ);
  mat.receiveShadow = true; root.add(mat);

  // windows — in the back wall, daylight from outside
  for (let x = 2.2; x < ROOM.x - 2; x += 3.6) {
    const pane = box(2.4, 1.62, .16, new T.MeshStandardMaterial({
      color: 0xeaf4ff, emissive: 0xdcecff, emissiveIntensity: 2.8, roughness: .07 }));
    pane.position.set(x, 1.85, 0); root.add(pane);
    // the frame is four thin rails — it does not cover the glass
    [2.70, 1.00].forEach(py => {
      const b = box(2.56, .07, .1, M.metal); b.position.set(x, py, .05); root.add(b);
    });
    [-1, 1].forEach(s => {
      const b = box(.07, 1.76, .1, M.metal); b.position.set(x + s * 1.245, 1.85, .05); root.add(b);
    });
    const mullion = box(.045, 1.62, .07, M.metal); mullion.position.set(x, 1.85, .06); root.add(mullion);
  }

  // ceiling light panels
  for (let x = 2.5; x < ROOM.x; x += 4.2) {
    for (let z = 2; z < ROOM.z; z += 4) {
      const p = new T.Mesh(new T.PlaneGeometry(1.5, .32), M.ceilingLed);
      p.rotation.x = Math.PI / 2; p.position.set(x, ROOM.h - .02, z); root.add(p);
    }
  }

  // the boss's glass partition
  const partition = (w, x, z, ry) => {
    const pane = new T.Mesh(new T.BoxGeometry(w, 2.4, .035), M.glass);
    pane.position.set(x, 1.2, z); pane.rotation.y = ry; root.add(pane);
    const top = box(w, .06, .07, M.metal); top.position.set(x, 2.43, z); top.rotation.y = ry; root.add(top);
    const bottom = box(w, .06, .07, M.metal); bottom.position.set(x, .03, z); bottom.rotation.y = ry; root.add(bottom);
  };
  partition(4.2, 17.2, 5.3, 0);
  partition(4.3, 15.1, 3.2, Math.PI / 2);

  scene.add(root);
  return root;
}

export const MATERIALS = M;
