// Procedural character — articulated, 1.75 m tall, able to sit and walk.
import * as T from 'three';
import { STATE, STATE_COLOUR, MODEL_SCALE } from './roster.js';

const SKIN     = [0xf2d3b6, 0xe8c09a, 0xd3a271, 0xb07a4e, 0x8d5a34, 0x6a4228];
const HAIR     = [0x2b2118, 0x4a3426, 0x6b4a2f, 0x1a1a1e, 0x8a6a42, 0xc8a165, 0x7a7f88];
const TROUSERS = [0x2b3040, 0x343a48, 0x24303d, 0x3b3340];

const geoCache = {};
const g = (k, f) => (geoCache[k] ||= f());

const capsule = (r, l) => g(`c${r}_${l}`, () => new T.CapsuleGeometry(r, l, 4, 12));
const sphere  = (r) => g(`s${r}`, () => new T.SphereGeometry(r, 18, 14));

function mat(colour, rough = .9) {
  return new T.MeshStandardMaterial({ color: colour, roughness: rough });
}

/**
 * Builds a character. The returned object:
 *   .root            — the group to add to the scene (feet at y=0)
 *   .setPose(p)      — one of POSE
 *   .update(dt, state)
 */
export function buildCharacter(opts) {
  const { shirt, model = 'sonnet', lead = false, boss = false } = opts;
  const scale = boss ? 1.04 : (lead ? 1.01 : 1) * (0.97 + MODEL_SCALE[model] * 0.03);

  const skin     = SKIN[(Math.random() * SKIN.length) | 0];
  const hair     = HAIR[(Math.random() * HAIR.length) | 0];
  const trousers = TROUSERS[(Math.random() * TROUSERS.length) | 0];

  const mSkin = mat(skin, .78), mHair = mat(hair, .85);
  const mShirt = mat(shirt, .93), mTrousers = mat(trousers, .94);
  const mShoe = mat(0x1d2026, .7);

  const root = new T.Group();

  // ── hips (overall height is set from here) ──
  const hips = new T.Group(); hips.position.y = .92; root.add(hips);

  // ── body ──
  const body = new T.Group(); hips.add(body);
  const torso = new T.Mesh(capsule(.17, .3), mShirt);
  torso.position.y = .25; torso.scale.set(1.08, 1, .76); body.add(torso);
  const shoulders = new T.Mesh(capsule(.17, .12), mShirt);
  shoulders.position.y = .42; shoulders.rotation.z = Math.PI / 2;
  shoulders.scale.set(1, 1.5, .8); body.add(shoulders);

  // collar
  const collar = new T.Mesh(sphere(.075), mShirt); collar.position.y = .47;
  collar.scale.set(1.3, .5, 1); body.add(collar);

  // ── neck + head ──
  const neck = new T.Mesh(capsule(.045, .06), mSkin); neck.position.y = .52; body.add(neck);
  const headG = new T.Group(); headG.position.y = .66; body.add(headG);
  const head = new T.Mesh(sphere(.115), mSkin); head.scale.set(.92, 1.06, .96); headG.add(head);

  // hair — one of three styles
  const style = (Math.random() * 3) | 0;
  if (style === 0) {
    const h = new T.Mesh(sphere(.122), mHair);
    h.scale.set(.95, .82, 1); h.position.y = .035; headG.add(h);
  } else if (style === 1) {
    const h = new T.Mesh(sphere(.126), mHair);
    h.scale.set(1, 1.02, 1.02); h.position.y = .012; headG.add(h);
    const backHair = new T.Mesh(capsule(.085, .1), mHair);
    backHair.position.set(0, -.06, -.055); backHair.scale.set(1.1, 1, .7); headG.add(backHair);
  } else {
    const h = new T.Mesh(sphere(.118), mHair);
    h.scale.set(.98, .55, 1); h.position.y = .07; headG.add(h);
  }
  // ears
  [-1, 1].forEach(sx => {
    const ear = new T.Mesh(sphere(.028), mSkin);
    ear.position.set(sx * .108, -.005, 0); ear.scale.set(.6, 1, .7); headG.add(ear);
  });
  // eyes — so which way the face is turned reads at a glance
  [-1, 1].forEach(sx => {
    const white = new T.Mesh(sphere(.019), mat(0xffffff, .3));
    white.position.set(sx * .042, .012, .098); white.scale.set(1, .85, .6); headG.add(white);
    const pupil = new T.Mesh(sphere(.0095), mat(0x241c16, .4));
    pupil.position.set(sx * .042, .012, .113); headG.add(pupil);
  });

  // ── arms ──
  const buildArm = (sx) => {
    const shoulder = new T.Group(); shoulder.position.set(sx * .215, .4, 0); body.add(shoulder);
    const upper = new T.Mesh(capsule(.052, .19), mShirt); upper.position.y = -.12; shoulder.add(upper);
    const elbow = new T.Group(); elbow.position.y = -.24; shoulder.add(elbow);
    const fore = new T.Mesh(capsule(.046, .17), mSkin); fore.position.y = -.11; elbow.add(fore);
    const hand = new T.Mesh(sphere(.055), mSkin); hand.position.y = -.22;
    hand.scale.set(.85, 1, .7); elbow.add(hand);
    return { shoulder, elbow };
  };
  const armL = buildArm(-1), armR = buildArm(1);

  // game controller — visible only in the console pose
  const pad = new T.Group(); pad.visible = false; body.add(pad);
  const padBody = new T.Mesh(new T.BoxGeometry(.15, .032, .085), mat(0x1f2229, .5));
  pad.add(padBody);
  [-1, 1].forEach(sx => {
    const grip = new T.Mesh(new T.BoxGeometry(.045, .03, .07), mat(0x1f2229, .5));
    grip.position.set(sx * .066, -.012, .035); grip.rotation.x = .35; pad.add(grip);
  });
  const lightBar = new T.Mesh(new T.BoxGeometry(.06, .008, .012),
    new T.MeshStandardMaterial({ color: 0x3aa0ff, emissive: 0x3aa0ff, emissiveIntensity: 2 }));
  lightBar.position.set(0, .018, -.04); pad.add(lightBar);
  pad.position.set(0, .2, .3);

  // carried in the right hand — the pose decides which one shows
  const handR = new T.Group(); handR.position.y = -.235; armR.elbow.add(handR);
  const mugG = new T.Group(); mugG.visible = false; handR.add(mugG);
  const mugBody = new T.Mesh(new T.CylinderGeometry(.037, .033, .1, 14), mat(0xf4f4f4, .5));
  mugBody.position.y = .035; mugG.add(mugBody);
  const brew = new T.Mesh(new T.CylinderGeometry(.031, .031, .004, 14), mat(0x3b2416, .4));
  brew.position.y = .078; mugG.add(brew);
  const mugHandle = new T.Mesh(new T.TorusGeometry(.027, .006, 6, 12), mat(0xf4f4f4, .5));
  mugHandle.position.set(.045, .035, 0); mugHandle.rotation.y = Math.PI / 2; mugG.add(mugHandle);

  const phone = new T.Mesh(new T.BoxGeometry(.076, .148, .011), mat(0x14171e, .3));
  phone.visible = false; handR.add(phone);
  const phoneScreen = new T.Mesh(new T.PlaneGeometry(.066, .128),
    new T.MeshStandardMaterial({ color: 0xbcd8ff, emissive: 0x7fb0ff, emissiveIntensity: 1.5 }));
  phoneScreen.position.z = .007; phone.add(phoneScreen);

  // ── legs ──
  const buildLeg = (sx) => {
    const hip = new T.Group(); hip.position.set(sx * .092, 0, 0); hips.add(hip);
    const upper = new T.Mesh(capsule(.072, .25), mTrousers); upper.position.y = -.17; hip.add(upper);
    const knee = new T.Group(); knee.position.y = -.33; hip.add(knee);
    const lower = new T.Mesh(capsule(.058, .25), mTrousers); lower.position.y = -.17; knee.add(lower);
    const foot = new T.Mesh(new T.BoxGeometry(.1, .062, .22), mShoe);
    foot.position.set(0, -.32, .045); knee.add(foot);
    return { hip, knee };
  };
  const legL = buildLeg(-1), legR = buildLeg(1);

  // ── state lamp ──
  const pipMat = new T.MeshStandardMaterial({ color: 0x8c94a8, emissive: 0x8c94a8, emissiveIntensity: 1.1 });
  const pip = new T.Mesh(sphere(.052), pipMat);
  pip.position.y = 2.06; root.add(pip);

  root.scale.setScalar(scale);
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  /* ───────── poses ───────── */
  const POSE = { STANDING: 0, SITTING: 1, WALKING: 2, FOOSBALL: 3, CONSOLE: 4,
                 COFFEE: 5, CHATTING: 6, PHONE: 7 };
  let pose = POSE.STANDING, phase = Math.random() * 6.28;
  const tempo = .86 + Math.random() * .3;   // so they don't all fidget on the same beat

  function setPose(p) { pose = p; }

  function update(dt, state) {
    phase += dt * tempo * (pose === POSE.WALKING ? 9 : pose === POSE.FOOSBALL ? 5.5 : 2.2);
    pad.visible = pose === POSE.CONSOLE;
    mugG.visible = pose === POSE.COFFEE;
    phone.visible = pose === POSE.PHONE;
    hips.rotation.z = 0; handR.rotation.x = 0;

    if (pose === POSE.FOOSBALL) {
      // standing, leaning in, both arms on the rods, torso swinging side to side
      const s = Math.sin(phase), h = Math.sin(phase * 2.6);
      hips.position.y = .92 - .018;
      hips.rotation.z = s * .07;
      body.rotation.x = .2;
      legL.hip.rotation.x = .12 + s * .07;
      legR.hip.rotation.x = .12 - s * .07;
      legL.knee.rotation.x = legR.knee.rotation.x = .1;
      armL.shoulder.rotation.x = -.52 + h * .14;
      armR.shoulder.rotation.x = -.52 - h * .14;
      armL.elbow.rotation.x = -.58; armR.elbow.rotation.x = -.58;
      armL.shoulder.rotation.z = .3; armR.shoulder.rotation.z = -.3;
      headG.rotation.x = .22;
    } else if (pose === POSE.CONSOLE) {
      // on the sofa, leaning back, controller in hand, thumbs moving
      const h = Math.sin(phase * 3.1);
      hips.position.y = .52;
      legL.hip.rotation.x = -1.28; legR.hip.rotation.x = -1.34;
      legL.knee.rotation.x = 1.18; legR.knee.rotation.x = 1.24;
      body.rotation.x = -.2;
      armL.shoulder.rotation.x = -.78 + h * .05;
      armR.shoulder.rotation.x = -.78 - h * .05;
      armL.elbow.rotation.x = -.72; armR.elbow.rotation.x = -.72;
      armL.shoulder.rotation.z = .26; armR.shoulder.rotation.z = -.26;
      headG.rotation.x = .1;
    } else if (pose === POSE.COFFEE) {
      // standing, lifting the mug now and then
      const r = Math.max(0, Math.sin(phase * .5));
      hips.position.y = .92 + Math.sin(phase * .6) * .006;
      hips.rotation.z = Math.sin(phase * .35) * .03;
      legL.hip.rotation.x = legR.hip.rotation.x = 0;
      legL.knee.rotation.x = legR.knee.rotation.x = 0;
      body.rotation.x = 0;
      armR.shoulder.rotation.x = -.26 - r * .92;
      armR.elbow.rotation.x = -.52 - r * 1.42;
      armR.shoulder.rotation.z = -.2;
      // keep the mug upright whatever the arm is doing
      handR.rotation.x = -(armR.shoulder.rotation.x + armR.elbow.rotation.x) - .2;
      armL.shoulder.rotation.x = .03; armL.elbow.rotation.x = -.22;
      armL.shoulder.rotation.z = .15;
      headG.rotation.x = -r * .12;
    } else if (pose === POSE.CHATTING) {
      // turned towards whoever is opposite, talking with one hand
      const s = Math.sin(phase * .9), j = Math.sin(phase * 1.7);
      hips.position.y = .92 + Math.abs(s) * .008;
      hips.rotation.z = s * .035;
      legL.hip.rotation.x = legR.hip.rotation.x = 0;
      legL.knee.rotation.x = legR.knee.rotation.x = 0;
      body.rotation.x = .03;
      armR.shoulder.rotation.x = -.45 - j * .3;
      armR.elbow.rotation.x = -1.0 - j * .25;
      armR.shoulder.rotation.z = -.32;
      armL.shoulder.rotation.x = .04; armL.elbow.rotation.x = -.2;
      armL.shoulder.rotation.z = .16;
      headG.rotation.x = .05 + j * .06;
    } else if (pose === POSE.PHONE) {
      // both hands in front, head tipped down at the screen
      const t = Math.sin(phase * 2.4);
      hips.position.y = .92 + Math.sin(phase * .5) * .005;
      hips.rotation.z = Math.sin(phase * .3) * .025;
      legL.hip.rotation.x = legR.hip.rotation.x = 0;
      legL.knee.rotation.x = legR.knee.rotation.x = 0;
      body.rotation.x = .05;
      armR.shoulder.rotation.x = -.85; armR.elbow.rotation.x = -1.3 + t * .035;
      armL.shoulder.rotation.x = -.8;  armL.elbow.rotation.x = -1.25;
      armR.shoulder.rotation.z = -.28; armL.shoulder.rotation.z = .28;
      handR.rotation.x = -(armR.shoulder.rotation.x + armR.elbow.rotation.x) + 1.15;
      headG.rotation.x = .34;
    } else if (pose === POSE.SITTING) {
      hips.position.y = .50;
      legL.hip.rotation.x = legR.hip.rotation.x = -1.48;
      legL.knee.rotation.x = legR.knee.rotation.x = 1.52;
      body.rotation.x = -.06;
      const typing = (state === STATE.WORKING || state === STATE.MEETING);
      const t = typing ? Math.sin(phase * 3.4) * .09 : 0;
      // shoulder -.95 / elbow -.62: forearm horizontal, hands at desk height
      armL.shoulder.rotation.x = -.95 + t;
      armR.shoulder.rotation.x = -.95 - t;
      armL.elbow.rotation.x = armR.elbow.rotation.x = -.62;
      armL.shoulder.rotation.z = .12; armR.shoulder.rotation.z = -.12;
    } else if (pose === POSE.WALKING) {
      hips.position.y = .92 + Math.abs(Math.sin(phase)) * .022;
      const s = Math.sin(phase) * .52;
      legL.hip.rotation.x = s;
      legR.hip.rotation.x = -s;
      legL.knee.rotation.x = Math.max(0, -s) * .9;
      legR.knee.rotation.x = Math.max(0, s) * .9;
      armL.shoulder.rotation.x = -s * .62;
      armR.shoulder.rotation.x = s * .62;
      armL.elbow.rotation.x = armR.elbow.rotation.x = -.3;
      armL.shoulder.rotation.z = .1; armR.shoulder.rotation.z = -.1;
      body.rotation.x = .04;
    } else {
      hips.position.y = .92 + Math.sin(phase * .6) * .006;
      legL.hip.rotation.x = legR.hip.rotation.x = 0;
      legL.knee.rotation.x = legR.knee.rotation.x = 0;
      const b = Math.sin(phase * .7) * .05;
      armL.shoulder.rotation.x = b; armR.shoulder.rotation.x = -b;
      armL.elbow.rotation.x = armR.elbow.rotation.x = -.18;
      armL.shoulder.rotation.z = .14; armR.shoulder.rotation.z = -.14;
      body.rotation.x = 0;
    }

    // head: drops forward on an error; the play poses keep their own angle
    if (pose === POSE.STANDING || pose === POSE.SITTING || pose === POSE.WALKING)
      headG.rotation.x = state === STATE.ERROR ? .3 : Math.sin(phase * .4) * .035;

    const c = STATE_COLOUR[state] ?? 0x8c94a8;
    pipMat.color.setHex(c); pipMat.emissive.setHex(c);
    pip.visible = state !== STATE.ABSENT && state !== STATE.LEFT;
    const seated = pose === POSE.SITTING || pose === POSE.CONSOLE;
    pip.position.y = (seated ? 1.64 : 2.06) + Math.sin(phase * .9) * .03;
  }

  return { root, setPose, update, POSE, pip };
}

/** Hover / selection label — built lazily. */
export function makeLabel(name, subline, colour) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const x = c.getContext('2d');
  const r = 14, w = 512, h = subline ? 112 : 70;
  x.fillStyle = 'rgba(13,16,23,.93)';
  x.beginPath(); x.roundRect(4, 4, w - 8, h, r); x.fill();
  x.strokeStyle = '#' + colour.toString(16).padStart(6, '0') + 'aa';
  x.lineWidth = 3; x.stroke();
  x.fillStyle = '#' + colour.toString(16).padStart(6, '0');
  x.font = '600 34px ui-sans-serif, system-ui, sans-serif';
  x.fillText(name, 24, 48);
  if (subline) {
    x.fillStyle = '#9aa3b5'; x.font = '26px ui-sans-serif, system-ui, sans-serif';
    x.fillText(subline, 24, 90);
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const sp = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  sp.scale.set(1.9, .48, 1); sp.renderOrder = 999;
  return sp;
}
