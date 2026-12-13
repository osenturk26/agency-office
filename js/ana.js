import * as T from 'three';
import { AJANLAR, SEFLER, DEPTS, ODA, PATRON_Z, TOPLANTI, MOLA, KAPI, KAHVE,
         DURUM, DURUM_RENK, MODEL_OLCU, MOLADA, senaryoKur } from './kadro.js';
import { akisBagla } from './akis.js';
import * as F from './mobilya.js';
import { karakterKur, etiketYap } from './ajan.js';

/* ═══════════════ sahne ═══════════════ */
const tuval = document.getElementById('sahne');
const renderer = new T.WebGLRenderer({ canvas: tuval, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.24;

const scene = new T.Scene();
scene.background = new T.Color(0x0b0d12);
scene.fog = new T.Fog(0x0b0d12, 34, 62);

const MERKEZ = new T.Vector3(ODA.x / 2, 1.1, ODA.z / 2);
const camera = new T.PerspectiveCamera(30, 1, 0.5, 140);
let acı = Math.PI * 0.26, yukseklik = 0.72, uzaklik = 36;
function kamerayiYerlestir() {
  camera.position.set(
    MERKEZ.x + Math.cos(acı) * uzaklik * Math.cos(yukseklik),
    MERKEZ.y + Math.sin(yukseklik) * uzaklik,
    MERKEZ.z + Math.sin(acı) * uzaklik * Math.cos(yukseklik));
  camera.lookAt(MERKEZ);
}

/* ── ışık ── */
scene.add(new T.HemisphereLight(0xcfe2f5, 0x3b404c, 1.05));
scene.add(new T.AmbientLight(0xffffff, 0.4));
// pencerelerden gelen soğuk dolgu — gölge üretmez, sadece karanlık köşeleri açar
const dolgu = new T.DirectionalLight(0xcfe4ff, 0.85);
dolgu.position.set(ODA.x * 0.4, 7, -12); scene.add(dolgu);
const dolgu2 = new T.DirectionalLight(0xffe9cf, 0.5);
dolgu2.position.set(-8, 6, ODA.z + 6); scene.add(dolgu2);
const gunes = new T.DirectionalLight(0xfff0dc, 2.0);
gunes.position.set(16, 17, -9);
gunes.target.position.copy(MERKEZ);
gunes.castShadow = true;
gunes.shadow.mapSize.set(2048, 2048);
gunes.shadow.camera.left = -18; gunes.shadow.camera.right = 18;
gunes.shadow.camera.top = 18;   gunes.shadow.camera.bottom = -18;
gunes.shadow.camera.near = 1;   gunes.shadow.camera.far = 56;
gunes.shadow.bias = -0.0012; gunes.shadow.normalBias = 0.022;
scene.add(gunes, gunes.target);
[[5, 4], [11, 7], [17, 11]].forEach(([x, z]) => {
  const l = new T.PointLight(0xfff2de, 16, 13, 2);
  l.position.set(x, ODA.h - 0.3, z); scene.add(l);
});

F.odaKur(scene, ODA, DEPTS, KAPI);

/* ═══════════════ yerleşim ═══════════════ */
const masalar = [];   // {x,z,rot,dept,dolu,sabit}
const kalici = {};    // dept -> masa (şefin)

function masaSirasi(dept) {
  const [x0, z0, x1, z1] = DEPTS[dept].zone;
  const genis = x1 - x0, derin = z1 - z0;
  const adet = Math.max(1, Math.floor(genis / 1.75));
  const sira = derin >= 3.9 ? 2 : 1;   // iki sıra sırt sırta oturur, aralarına yer lazım
  const bosluk = genis / adet;
  for (let s = 0; s < sira; s++) {
    const zc = sira === 2 ? (s === 0 ? z0 + 0.7 : z1 - 0.6) : z0 + 0.9;
    const rot = s === 0 ? 0 : Math.PI;
    for (let i = 0; i < adet; i++) {
      const xc = x0 + bosluk * (i + 0.5);
      const m = F.masa(1.0);
      m.position.set(xc, 0, zc); m.rotation.y = rot; scene.add(m);
      const otur = { x: xc, z: zc + (rot === 0 ? 0.64 : -0.64) };
      const sand = F.koltuk(0x2f3440);
      sand.position.set(otur.x, 0, otur.z); sand.rotation.y = rot + Math.PI; scene.add(sand);
      masalar.push({ ...otur, rot: rot + Math.PI, dept, dolu: false, mesh: m });
    }
  }
}
Object.keys(DEPTS).forEach(masaSirasi);

// şefe kalıcı masa
SEFLER.forEach(s => {
  const m = masalar.find(x => x.dept === s.dept && !x.dolu);
  if (m) { m.dolu = true; m.sabit = true; kalici[s.dept] = m; }
});

// patron odası
{
  const m = F.masa(1.18); m.position.set(17.3, 0, 2.4); m.rotation.y = Math.PI * 0.5; scene.add(m);
  const ikinci = F.monitor(0.5); ikinci.position.set(17.3 + 0.02, 0.748, 1.55);
  ikinci.rotation.y = Math.PI * 0.5; scene.add(ikinci);
  const k = F.koltuk(0x3c3426); k.position.set(16.3, 0, 2.4); k.rotation.y = Math.PI * 0.5; scene.add(k);
  const d = F.dolap(); d.position.set(18.7, 0, 4.5); d.rotation.y = Math.PI; scene.add(d);
  const b = F.bitki(1.15); b.position.set(18.8, 0, 1.0); scene.add(b);
  var PATRON_MASA = { x: 16.3, z: 2.4, rot: Math.PI * 0.5 };
}

// toplantı odası
const toplantiKoltuk = [];
{
  const cx = (TOPLANTI[0] + TOPLANTI[2]) / 2, cz = (TOPLANTI[1] + TOPLANTI[3]) / 2;
  const masa = F.toplantiMasasi(3.6, 1.7); masa.position.set(cx, 0, cz); scene.add(masa);
  const N = 10;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 + 0.31;
    const px = cx + Math.cos(a) * 2.32, pz = cz + Math.sin(a) * 1.48;
    const k = F.koltuk(0x39404f); k.position.set(px, 0, pz);
    k.rotation.y = Math.atan2(cx - px, cz - pz); scene.add(k);
    toplantiKoltuk.push({ x: px, z: pz, rot: k.rotation.y, dolu: false });
  }
  const tahta = F.beyazTahta(); tahta.position.set(cx, 0, TOPLANTI[1] - 0.55); scene.add(tahta);
}

// ───── mola odası: langırt, TV + PlayStation, kahve köşesi ─────
const langirtYerleri = [], kanepeYerleri = [], kahveYerleri = [],
      telefonYerleri = [], sohbetYerleri = [];
{
  // langırt masası — dört oyuncu, karşılıklı ikişer
  const LX = 15.95, LZ = 12.0;
  const lg = F.langirt(); lg.position.set(LX, 0, LZ); scene.add(lg);
  [[-.37, -.82, 0], [.37, -.82, 0], [-.37, .82, Math.PI], [.37, .82, Math.PI]]
    .forEach(([dx, dz, rot]) => langirtYerleri.push({ x: LX + dx, z: LZ + dz, rot, dolu: false }));

  // TV köşesi — kanepe karşıda, arada sehpa
  const TX = 18.0;
  const tv = F.tvKosesi(); tv.position.set(TX, 0, 15.35); tv.rotation.y = Math.PI; scene.add(tv);
  const kn = F.kanepe(); kn.position.set(TX, 0, 13.35); scene.add(kn);
  const sh = F.sehpa(); sh.position.set(TX, 0, 14.35); scene.add(sh);
  [-.62, 0, .62].forEach(dx => kanepeYerleri.push({ x: TX + dx, z: 13.42, rot: 0, dolu: false }));

  // kahve köşesi
  const tezgah = new T.Mesh(new T.BoxGeometry(2.3, .9, .6), F.MALZEME.masaKoyu);
  tezgah.position.set(15.5, .45, 15.55); tezgah.castShadow = tezgah.receiveShadow = true; scene.add(tezgah);
  const km = F.kahveMakinesi(); km.position.set(KAHVE.x, 0, KAHVE.z + .2); km.rotation.y = Math.PI; scene.add(km);

  // kahve tezgâhının önü
  [14.8, 15.5, 16.2].forEach(x => kahveYerleri.push({ x, z: 14.95, rot: 0, dolu: false }));

  // telefona bakacak köşeler
  [[14.6, 12.5, Math.PI * .5], [14.6, 14.5, Math.PI * .5], [19.2, 11.5, -Math.PI * .5]]
    .forEach(([x, z, rot]) => telefonYerleri.push({ x, z, rot, dolu: false }));

  // sohbet çiftleri — ikisi karşılıklı duruyor
  [[{ x: 14.95, z: 12.6, rot: 0 }, { x: 14.95, z: 13.6, rot: Math.PI }],
   [{ x: 17.0, z: 11.2, rot: Math.PI * .5 }, { x: 18.0, z: 11.2, rot: -Math.PI * .5 }]]
    .forEach(([a, b]) => {
      a.dolu = b.dolu = false; a.es = b; b.es = a;
      sohbetYerleri.push(a, b);
    });

  [[14.7, 10.8], [19.2, 10.7]].forEach(([x, z]) => { const b = F.bitki(); b.position.set(x, 0, z); scene.add(b); });
}
// köşe bitkileri ve dolaplar
[[7.1, 5.7], [14.0, 5.7], [7.1, 10.4], [14.0, 10.4]].forEach(([x, z]) => {
  const b = F.bitki(0.9); b.position.set(x, 0, z); scene.add(b);
});
[[6.9, 1.4], [13.7, 12.9]].forEach(([x, z]) => { const d = F.dolap(); d.position.set(x, 0, z); scene.add(d); });

/* ═══════════════ aktörler ═══════════════ */
const KORIDOR_X = [7.15, 13.95];
function rota(a, b, sapma = 0) {
  const cx = KORIDOR_X.reduce((p, c) => Math.abs(c - (a.x + b.x) / 2) < Math.abs(p - (a.x + b.x) / 2) ? c : p)
             + sapma;   // herkes koridorun tam ortasından yürümesin
  const yol = [];
  if (Math.abs(a.x - b.x) > 2.2 || Math.abs(a.z - b.z) > 2.2) {
    yol.push({ x: cx, z: a.z }); yol.push({ x: cx, z: b.z });
  }
  yol.push({ x: b.x, z: b.z });
  return yol;
}

/** Kapı önünde herkes aynı noktaya yığılmasın diye kişiye özel çıkış noktası. */
const kapiNoktasi = a => ({ x: KAPI.x, z: KAPI.z + (a.sapma || 0) * .6 });

const aktorler = [];
function aktorYap(tanim, tur) {
  const dept = tanim.dept;
  const k = karakterKur({
    gomlek: tur === 'patron' ? 0x8a6a2e : DEPTS[dept].gomlek,
    model: tanim.model || 'sonnet', sef: tur === 'sef', patron: tur === 'patron',
  });
  const secim = new T.Mesh(new T.BoxGeometry(0.72, 1.85, 0.72),
    new T.MeshBasicMaterial({ visible: false }));
  secim.position.y = 0.92; secim.userData.id = tanim.id; k.kok.add(secim);

  const halka = new T.Mesh(new T.RingGeometry(0.38, 0.47, 28),
    new T.MeshBasicMaterial({ color: dept ? DEPTS[dept].renk : 0xFFD54F,
      transparent: true, opacity: .85, side: T.DoubleSide }));
  halka.rotation.x = -Math.PI / 2; halka.position.y = 0.015; halka.visible = false; k.kok.add(halka);

  const a = {
    ...tanim, tur, k, secim, halka, etiket: null,
    durum: tur === 'ajan' ? DURUM.GELMEDI : DURUM.MOLA,
    pos: { ...KAPI }, yol: [], hedefRot: 0, masa: null, koltuk: null,
    sapma: (Math.random() - .5) * 1.3,
    not: '', cikisZamani: null,
  };
  k.kok.position.set(a.pos.x, 0, a.pos.z);
  k.kok.visible = tur !== 'ajan';
  scene.add(k.kok);
  aktorler.push(a);
  return a;
}

const patron = aktorYap({ id: 'PATRON · orkestratör', dept: null, model: 'opus',
  gorev: 'brief okunuyor' }, 'patron');
patron.pos = { ...PATRON_MASA }; patron.k.kok.position.set(PATRON_MASA.x, 0, PATRON_MASA.z);
patron.k.kok.rotation.y = patron.hedefRot = PATRON_MASA.rot;
patron.k.pozVer(patron.k.POZ.OTURUR);
patron.durum = DURUM.CALISIYOR;

SEFLER.forEach(s => {
  const a = aktorYap({ ...s, model: 'sonnet', gorev: 'departman koordinasyonu' }, 'sef');
  const m = kalici[s.dept];
  a.pos = { x: m.x, z: m.z }; a.masa = m;
  a.k.kok.position.set(m.x, 0, m.z);
  a.k.kok.rotation.y = a.hedefRot = m.rot;   // hedefRot'suz bırakılırsa yumuşatma onu 0'a çevirip masaya sırtını döndürüyordu
  a.k.pozVer(a.k.POZ.OTURUR); a.durum = DURUM.CALISIYOR;
});

AJANLAR.forEach(t => aktorYap(t, 'ajan'));
const bul = id => aktorler.find(a => a.id === id);

/* ═══════════════ davranış ═══════════════ */
function yurut(a, hedef, sonra, rot) {
  a.yol = rota(a.pos, hedef, a.sapma); a.sonra = sonra; a.sonRot = rot;
  a.durum = DURUM.YURUYOR; a.k.pozVer(a.k.POZ.YURUR);
  a.k.kok.visible = true;
}
function bosMasa(dept) {
  return masalar.find(m => m.dept === dept && !m.dolu)
      || masalar.find(m => !m.dolu && !m.sabit);
}
function bosKoltuk() { return toplantiKoltuk.find(k => !k.dolu); }

const ofis = {
  faz(metin) { fazMetni = metin; },
  /** Dalga planından gelen görev metnini ajana geçirir (canlı akışta kullanılır). */
  gorevVer(id, gorev) { const a = bul(id); if (a && gorev) a.gorev = gorev; },
  ajanGir(id, toplanti) {
    const a = bul(id); if (!a) return;
    a.pos = { x: KAPI.x, z: KAPI.z + (Math.random() - .5) * .7 };
    a.k.kok.position.set(a.pos.x, 0, a.pos.z);
    a.not = a.gorev; a.cikisZamani = null;
    if (toplanti) {
      const k = bosKoltuk();
      if (k) { k.dolu = true; a.koltuk = k; yurut(a, k, DURUM.TOPLANTI, k.rot); return; }
    }
    const m = bosMasa(a.dept);
    if (m) { m.dolu = true; a.masa = m; yurut(a, m, DURUM.CALISIYOR, m.rot); }
    else {
      const k = bosKoltuk();
      if (k) { k.dolu = true; a.koltuk = k; yurut(a, k, DURUM.TOPLANTI, k.rot); }
      else molayaGonder(a);
    }
  },
  ajanBitir(id, not) {
    const a = bul(id); if (!a || a.durum === DURUM.GELMEDI) return;
    a.cikisZamani = saat + 13 + Math.random() * 12;
    a.bekle = saat + .5 + Math.random() * 8;   // işi biten masadan hemen fırlamıyor
    a.not = not || 'işi bitti';
  },
  ajanHata(id) {
    const a = bul(id); if (!a) return;
    a.bekle = null; yerBosalt(a); a.not = 'araç hatası · yeniden denenecek';
    const nokta = { x: KAHVE.x - 0.4 + Math.random() * 0.8, z: KAHVE.z - 1.15 };
    yurut(a, nokta, DURUM.HATA, Math.PI);
  },
  bastanBasla() {
    aktorler.filter(a => a.tur === 'ajan').forEach(a => {
      yerBosalt(a); a.durum = DURUM.GELMEDI; a.yol = [];
      a.k.kok.visible = false; a.cikisZamani = null; a.bekle = null; a.not = '';
    });
    saat = 0; adim = 0;
  },
};
function yerBosalt(a) {
  if (a.masa && !a.masa.sabit) { a.masa.dolu = false; a.masa = null; }
  if (a.koltuk) { a.koltuk.dolu = false; a.koltuk = null; }
  if (a.oyun) { a.oyun.dolu = false; a.oyun = null; }
}

/** İşi biten ajanı mola odasına yollar. Boş aktivite yoksa ofisten çıkar —
 *  boş boş dikilen ajan istemiyoruz. */
function molayaGonder(a) {
  // herkes molaya kalmaz; yaklaşık üçte biri işi bitince doğrudan çıkar
  if (Math.random() < .28) { a.not = 'çıkış'; a.cikisZamani = null; yurut(a, kapiNoktasi(a), DURUM.CIKTI); return; }
  const se = [];
  const ekle = (yer, durum, not, agirlik) => { if (yer) se.push({ yer, durum, not, agirlik }); };
  ekle(langirtYerleri.find(y => !y.dolu), DURUM.LANGIRT, 'langırt oynuyor', 4);
  ekle(kanepeYerleri.find(y => !y.dolu),  DURUM.KONSOL,  'PlayStation oynuyor', 3);
  ekle(kahveYerleri.find(y => !y.dolu),   DURUM.KAHVE,   'kahve molası', 2);
  ekle(telefonYerleri.find(y => !y.dolu), DURUM.TELEFON, 'telefona bakıyor', 1);
  // sohbete önce birinin yanına katıl; kimse yoksa yeni bir köşe aç
  const katil = sohbetYerleri.find(y => !y.dolu && y.es.dolu);
  if (katil) ekle(katil, DURUM.SOHBET, 'sohbet ediyor', 5);
  else ekle(sohbetYerleri.find(y => !y.dolu && !y.es.dolu), DURUM.SOHBET, 'sohbet ediyor', 1);

  if (!se.length) { a.not = 'çıkış'; a.cikisZamani = null; yurut(a, kapiNoktasi(a), DURUM.CIKTI); return; }

  let r = Math.random() * se.reduce((n, x) => n + x.agirlik, 0), s = se[0];
  for (const x of se) { r -= x.agirlik; if (r <= 0) { s = x; break; } }
  s.yer.dolu = true; a.oyun = s.yer; a.not = s.not;
  yurut(a, s.yer, s.durum, s.yer.rot);
}
function rastgeleNokta(dept) {
  const z = dept ? DEPTS[dept].zone : MOLA;
  return { x: z[0] + 0.7 + Math.random() * (z[2] - z[0] - 1.4),
           z: z[1] + 0.7 + Math.random() * (z[3] - z[1] - 1.4) };
}

/* ═══════════════ döngü ═══════════════ */
let saat = 0, adim = 0, oynat = true, hiz = 1, fazMetni = 'ofis kapalı';
let canli = false;   // gerçek olay geldiyse sahte senaryo susar
let secili = null, uzerinde = null;
const senaryo = senaryoKur(ofis);

const takvim = new T.Clock();
function dongu() {
  requestAnimationFrame(dongu);
  const dt = Math.min(0.05, takvim.getDelta());

  if (oynat) {
    saat += dt * hiz;
    // Canlı akış varken maket senaryosu ilerlemez; ikisi birden oynarsa ofis yalan söyler.
    if (!canli) while (adim < senaryo.length && senaryo[adim].t <= saat) senaryo[adim++].fn();
  }

  for (const a of aktorler) {
    if (oynat && a.bekle && saat > a.bekle) { a.bekle = null; yerBosalt(a); molayaGonder(a); }

    if (oynat && a.durum === DURUM.YURUYOR && a.yol.length) {
      const h = a.yol[0];
      const dx = h.x - a.pos.x, dz = h.z - a.pos.z;
      const d = Math.hypot(dx, dz), v = 1.8 * dt * hiz;   // tempolu ofis yürüyüşü
      a.hedefRot = Math.atan2(dx, dz);
      if (d <= v) {
        a.pos = { ...h }; a.yol.shift();
        if (!a.yol.length) {
          a.durum = a.sonra || DURUM.MOLA;
          if (a.sonRot !== undefined) a.hedefRot = a.sonRot;
          a.k.pozVer(
            a.durum === DURUM.CALISIYOR || a.durum === DURUM.TOPLANTI ? a.k.POZ.OTURUR
            : a.durum === DURUM.LANGIRT ? a.k.POZ.LANGIRT
            : a.durum === DURUM.KONSOL ? a.k.POZ.KONSOL
            : a.durum === DURUM.KAHVE ? a.k.POZ.KAHVE
            : a.durum === DURUM.SOHBET ? a.k.POZ.SOHBET
            : a.durum === DURUM.TELEFON ? a.k.POZ.TELEFON
            : a.k.POZ.AYAKTA);
          if (a.durum === DURUM.CIKTI) a.k.kok.visible = false;
        }
      } else { a.pos.x += dx / d * v; a.pos.z += dz / d * v; }
      a.k.kok.position.set(a.pos.x, 0, a.pos.z);
    } else if (oynat && a.tur === 'ajan' && MOLADA.includes(a.durum)) {
      // molada olan yerinde oynar; vakti gelince yerini bırakıp çıkar
      if (a.cikisZamani && saat > a.cikisZamani) {
        yerBosalt(a); a.not = 'çıkış'; a.cikisZamani = null;
        yurut(a, kapiNoktasi(a), DURUM.CIKTI);
      }
    }
    // dönüş yumuşatma
    let fark = a.hedefRot - a.k.kok.rotation.y;
    while (fark > Math.PI) fark -= Math.PI * 2;
    while (fark < -Math.PI) fark += Math.PI * 2;
    a.k.kok.rotation.y += fark * Math.min(1, dt * 9);
    a.k.guncelle(dt, a.durum);
    a.halka.visible = (secili === a.id || uzerinde === a.id);
    if (a.etiket) a.etiket.visible = a.halka.visible;
  }

  // yürüyen ajanları birbirinden it — oturanlar yerinden oynamaz
  if (oynat) for (const a of aktorler) {
    if (a.durum !== DURUM.YURUYOR || !a.k.kok.visible) continue;
    for (const b of aktorler) {
      if (b === a || b.durum !== DURUM.YURUYOR || !b.k.kok.visible) continue;
      const dx = a.pos.x - b.pos.x, dz = a.pos.z - b.pos.z, d2 = dx * dx + dz * dz;
      if (d2 > 1e-4 && d2 < .49) {
        const d = Math.sqrt(d2), it = Math.min((.7 - d) * .5, .07);
        a.pos.x += dx / d * it; a.pos.z += dz / d * it;
        a.k.kok.position.set(a.pos.x, 0, a.pos.z);
      }
    }
  }

  renderer.render(scene, camera);
  hudGuncelle();
}

/* ═══════════════ etkileşim ═══════════════ */
const ray = new T.Raycaster(), fare = new T.Vector2();
function hedefBul(ev) {
  const r = tuval.getBoundingClientRect();
  fare.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(fare, camera);
  const kutular = aktorler.filter(a => a.k.kok.visible).map(a => a.secim);
  const v = ray.intersectObjects(kutular, false);
  return v.length ? v[0].object.userData.id : null;
}
let suruklu = false, sonX = 0, sonY = 0;
tuval.addEventListener('pointerdown', e => { suruklu = true; sonX = e.clientX; sonY = e.clientY; });
addEventListener('pointerup', e => {
  if (suruklu && Math.hypot(e.clientX - sonX, e.clientY - sonY) < 4) {
    const id = hedefBul(e); if (id) sec(id);
  }
  suruklu = false;
});
addEventListener('pointermove', e => {
  if (suruklu) {
    acı -= (e.clientX - sonX) * 0.006;
    yukseklik = Math.max(0.22, Math.min(1.32, yukseklik + (e.clientY - sonY) * 0.004));
    sonX = e.clientX; sonY = e.clientY; kamerayiYerlestir();
  } else {
    uzerinde = hedefBul(e);
    tuval.style.cursor = uzerinde ? 'pointer' : 'grab';
  }
});
tuval.addEventListener('wheel', e => {
  e.preventDefault();
  uzaklik = Math.max(9, Math.min(46, uzaklik + e.deltaY * 0.02)); kamerayiYerlestir();
}, { passive: false });

function sec(id) {
  secili = id;
  const a = bul(id); if (!a) return;
  aktorler.forEach(x => { if (x.etiket) { x.k.kok.remove(x.etiket); x.etiket = null; } });
  const renk = a.dept ? DEPTS[a.dept].renk : 0xFFD54F;
  const e = etiketYap(a.id, a.not || a.gorev, renk);
  e.position.y = 2.42; a.k.kok.add(e); a.etiket = e;
  document.querySelectorAll('.satir').forEach(s => s.classList.toggle('acik', s.id === 'r-' + id));
  const dep = a.dept ? DEPTS[a.dept].ad : 'yönetim';
  document.getElementById('detay').innerHTML =
    `<h4 style="color:#${renk.toString(16).padStart(6, '0')}">${a.id}</h4>
     <div><span class="k">departman</span>${dep}</div>
     <div><span class="k">model</span>${a.model === 'script'
       ? '<span style="color:#6c7488">model yok — deterministik script</span>'
       : a.model + ' <span style="color:#6c7488">· masa ' + MODEL_OLCU[a.model] + '×</span>'}</div>
     <div><span class="k">masa</span>${a.tur === 'ajan' ? 'kalıcı yok (hot-desk)' : 'kalıcı masa'}</div>
     <div><span class="k">durum</span><span style="color:#${(DURUM_RENK[a.durum] || 0x888).toString(16).padStart(6, '0')}">${a.durum}</span></div>
     <div><span class="k">görev</span>${a.not || a.gorev}</div>`;
}

/* ═══════════════ HUD ═══════════════ */
const $ = id => document.getElementById(id);
function kadroKur() {
  const el = $('kadro');
  AJANLAR.forEach(a => {
    const d = document.createElement('div');
    d.className = 'satir'; d.id = 'r-' + a.id;
    d.innerHTML = `<i class="nokta n"></i>
      <span class="ad" style="color:#${DEPTS[a.dept].renk.toString(16).padStart(6, '0')}">${a.id}</span>
      <span class="rozet">${a.model}</span><span class="dr">—</span>`;
    d.onclick = () => sec(a.id);
    el.appendChild(d);
  });
}
let sonHud = 0;
function hudGuncelle() {
  if (performance.now() - sonHud < 120) return;
  sonHud = performance.now();
  let c = 0, t = 0, b = 0, h = 0;
  for (const a of aktorler) {
    if (a.tur !== 'ajan') continue;
    // Yürüyen ajan gideceği yere göre sayılır: masaya giden "çalışıyor",
    // langırta giden "molada". Yoksa yürüyen herkes molada görünüyordu.
    const d = a.durum === DURUM.YURUYOR ? (a.sonra || a.durum) : a.durum;
    if (d === DURUM.CALISIYOR) c++;
    else if (d === DURUM.TOPLANTI) t++;
    else if (d === DURUM.HATA) h++;
    else if (MOLADA.includes(d)) b++;
    const satir = $('r-' + a.id); if (!satir) continue;
    satir.querySelector('.n').style.background = '#' + (DURUM_RENK[a.durum] || 0x3a4052).toString(16).padStart(6, '0');
    satir.querySelector('.dr').textContent = a.durum === DURUM.GELMEDI ? '—' : a.durum;
    satir.classList.toggle('sonuk', a.durum === DURUM.GELMEDI || a.durum === DURUM.CIKTI);
  }
  $('s-calisiyor').textContent = c; $('s-toplanti').textContent = t;
  $('s-bosta').textContent = b; $('s-hata').textContent = h;
  $('faz').textContent = fazMetni;
  $('saat').textContent = String(Math.floor(saat / 60)).padStart(2, '0') + ':' +
                          String(Math.floor(saat % 60)).padStart(2, '0');
}

$('oynat').onclick = () => { oynat = !oynat; $('oynat').textContent = oynat ? '⏸ Duraklat' : '▶ Oynat'; };
$('hiz').onclick = () => { hiz = hiz === 1 ? 2 : hiz === 2 ? 4 : 1; $('hiz').textContent = 'Hız ×' + hiz; };
$('atla').onclick = () => { const n = senaryo.find(s => s.t > saat + 1.5); if (n) saat = n.t - 0.3; };

// ── canlı olay akışı ──
akisBagla(ofis, {
  canliyaGec() {
    if (canli) return;
    canli = true;
    ofis.bastanBasla();              // maketten kalan figürleri temizle
    $('atla').disabled = true;       // canlı akışta ileri sarmak anlamsız
    $('atla').title = 'canlı akışta kapalı';
  },
  durumYaz(metin) { $('aciklama').textContent = metin; },
});
$('sifirla').onclick = () => ofis.bastanBasla();

function boyutla() {
  const r = tuval.parentElement.getBoundingClientRect();
  renderer.setSize(r.width, r.height, false);
  camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
}
addEventListener('resize', boyutla);

kadroKur(); boyutla(); kamerayiYerlestir(); dongu();
