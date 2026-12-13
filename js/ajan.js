// Prosedürel karakter — eklemli, 1.75 m boyunda, oturabilen/yürüyebilen.
import * as T from 'three';
import { DURUM, DURUM_RENK, MODEL_OLCU } from './kadro.js';

const TEN   = [0xf2d3b6, 0xe8c09a, 0xd3a271, 0xb07a4e, 0x8d5a34, 0x6a4228];
const SAC   = [0x2b2118, 0x4a3426, 0x6b4a2f, 0x1a1a1e, 0x8a6a42, 0xc8a165, 0x7a7f88];
const PANT  = [0x2b3040, 0x343a48, 0x24303d, 0x3b3340];

const geoCache = {};
const g = (k, f) => (geoCache[k] ||= f());

const kapsul = (r, l) => g(`k${r}_${l}`, () => new T.CapsuleGeometry(r, l, 4, 12));
const kure   = (r) => g(`s${r}`, () => new T.SphereGeometry(r, 18, 14));

function mat(renk, kaba = .9) {
  return new T.MeshStandardMaterial({ color: renk, roughness: kaba });
}

/**
 * Karakter kurar. Dönen grup:
 *   .kok      — sahneye eklenecek grup (ayaklar y=0)
 *   .poz(ad)  — 'ayakta' | 'oturur' | 'yurur'
 *   .guncelle(dt, durum)
 */
export function karakterKur(opts) {
  const { gomlek, model = 'sonnet', sef = false, patron = false } = opts;
  const olcek = patron ? 1.04 : (sef ? 1.01 : 1) * (0.97 + MODEL_OLCU[model] * 0.03);

  const ten  = TEN[(Math.random() * TEN.length) | 0];
  const sac  = SAC[(Math.random() * SAC.length) | 0];
  const pant = PANT[(Math.random() * PANT.length) | 0];

  const mTen = mat(ten, .78), mSac = mat(sac, .85);
  const mGom = mat(gomlek, .93), mPant = mat(pant, .94);
  const mAyk = mat(0x1d2026, .7);

  const kok = new T.Group();

  // ── kalça (yükseklik buradan ayarlanır) ──
  const kalca = new T.Group(); kalca.position.y = .92; kok.add(kalca);

  // ── gövde ──
  const govde = new T.Group(); kalca.add(govde);
  const torso = new T.Mesh(kapsul(.17, .3), mGom);
  torso.position.y = .25; torso.scale.set(1.08, 1, .76); govde.add(torso);
  const omuz = new T.Mesh(kapsul(.17, .12), mGom);
  omuz.position.y = .42; omuz.rotation.z = Math.PI / 2; omuz.scale.set(1, 1.5, .8); govde.add(omuz);

  // yaka
  const yaka = new T.Mesh(kure(.075), mGom); yaka.position.y = .47;
  yaka.scale.set(1.3, .5, 1); govde.add(yaka);

  // ── boyun + kafa ──
  const boyun = new T.Mesh(kapsul(.045, .06), mTen); boyun.position.y = .52; govde.add(boyun);
  const kafaG = new T.Group(); kafaG.position.y = .66; govde.add(kafaG);
  const kafa = new T.Mesh(kure(.115), mTen); kafa.scale.set(.92, 1.06, .96); kafaG.add(kafa);

  // saç — üç stilden biri
  const stil = (Math.random() * 3) | 0;
  if (stil === 0) {
    const s = new T.Mesh(kure(.122), mSac);
    s.scale.set(.95, .82, 1); s.position.y = .035; kafaG.add(s);
  } else if (stil === 1) {
    const s = new T.Mesh(kure(.126), mSac);
    s.scale.set(1, 1.02, 1.02); s.position.y = .012; kafaG.add(s);
    const arka = new T.Mesh(kapsul(.085, .1), mSac);
    arka.position.set(0, -.06, -.055); arka.scale.set(1.1, 1, .7); kafaG.add(arka);
  } else {
    const s = new T.Mesh(kure(.118), mSac);
    s.scale.set(.98, .55, 1); s.position.y = .07; kafaG.add(s);
  }
  // kulaklar
  [-1, 1].forEach(sx => {
    const k = new T.Mesh(kure(.028), mTen);
    k.position.set(sx * .108, -.005, 0); k.scale.set(.6, 1, .7); kafaG.add(k);
  });
  // gözler — yüzün hangi yöne baktığı belli olsun diye
  [-1, 1].forEach(sx => {
    const go = new T.Mesh(kure(.019), mat(0xffffff, .3));
    go.position.set(sx * .042, .012, .098); go.scale.set(1, .85, .6); kafaG.add(go);
    const bb = new T.Mesh(kure(.0095), mat(0x241c16, .4));
    bb.position.set(sx * .042, .012, .113); kafaG.add(bb);
  });

  // ── kollar ──
  const kolYap = (sx) => {
    const omuzG = new T.Group(); omuzG.position.set(sx * .215, .4, 0); govde.add(omuzG);
    const ust = new T.Mesh(kapsul(.052, .19), mGom); ust.position.y = -.12; omuzG.add(ust);
    const dirsek = new T.Group(); dirsek.position.y = -.24; omuzG.add(dirsek);
    const on = new T.Mesh(kapsul(.046, .17), mTen); on.position.y = -.11; dirsek.add(on);
    const el = new T.Mesh(kure(.055), mTen); el.position.y = -.22; el.scale.set(.85, 1, .7); dirsek.add(el);
    return { omuzG, dirsek };
  };
  const kolSol = kolYap(-1), kolSag = kolYap(1);

  // oyun kumandası — yalnızca PlayStation pozunda görünür
  const kumanda = new T.Group(); kumanda.visible = false; govde.add(kumanda);
  const kGovde = new T.Mesh(new T.BoxGeometry(.15, .032, .085), mat(0x1f2229, .5));
  kumanda.add(kGovde);
  [-1, 1].forEach(sx => {
    const tutamak = new T.Mesh(new T.BoxGeometry(.045, .03, .07), mat(0x1f2229, .5));
    tutamak.position.set(sx * .066, -.012, .035); tutamak.rotation.x = .35; kumanda.add(tutamak);
  });
  const isikCubugu = new T.Mesh(new T.BoxGeometry(.06, .008, .012),
    new T.MeshStandardMaterial({ color: 0x3aa0ff, emissive: 0x3aa0ff, emissiveIntensity: 2 }));
  isikCubugu.position.set(0, .018, -.04); kumanda.add(isikCubugu);
  kumanda.position.set(0, .2, .3);

  // sağ elde taşınanlar — poza göre biri görünür
  const elSag = new T.Group(); elSag.position.y = -.235; kolSag.dirsek.add(elSag);
  const kupaG = new T.Group(); kupaG.visible = false; elSag.add(kupaG);
  const kupaGovde = new T.Mesh(new T.CylinderGeometry(.037, .033, .1, 14), mat(0xf4f4f4, .5));
  kupaGovde.position.y = .035; kupaG.add(kupaGovde);
  const kahve = new T.Mesh(new T.CylinderGeometry(.031, .031, .004, 14), mat(0x3b2416, .4));
  kahve.position.y = .078; kupaG.add(kahve);
  const kupaKulp = new T.Mesh(new T.TorusGeometry(.027, .006, 6, 12), mat(0xf4f4f4, .5));
  kupaKulp.position.set(.045, .035, 0); kupaKulp.rotation.y = Math.PI / 2; kupaG.add(kupaKulp);

  const telefon = new T.Mesh(new T.BoxGeometry(.076, .148, .011), mat(0x14171e, .3));
  telefon.visible = false; elSag.add(telefon);
  const telEkran = new T.Mesh(new T.PlaneGeometry(.066, .128),
    new T.MeshStandardMaterial({ color: 0xbcd8ff, emissive: 0x7fb0ff, emissiveIntensity: 1.5 }));
  telEkran.position.z = .007; telefon.add(telEkran);

  // ── bacaklar ──
  const bacakYap = (sx) => {
    const kalcaG = new T.Group(); kalcaG.position.set(sx * .092, 0, 0); kalca.add(kalcaG);
    const ust = new T.Mesh(kapsul(.072, .25), mPant); ust.position.y = -.17; kalcaG.add(ust);
    const diz = new T.Group(); diz.position.y = -.33; kalcaG.add(diz);
    const alt = new T.Mesh(kapsul(.058, .25), mPant); alt.position.y = -.17; diz.add(alt);
    const ayak = new T.Mesh(new T.BoxGeometry(.1, .062, .22), mAyk);
    ayak.position.set(0, -.32, .045); diz.add(ayak);
    return { kalcaG, diz };
  };
  const bacakSol = bacakYap(-1), bacakSag = bacakYap(1);

  // ── durum lambası ──
  const pipMat = new T.MeshStandardMaterial({ color: 0x8c94a8, emissive: 0x8c94a8, emissiveIntensity: 1.1 });
  const pip = new T.Mesh(kure(.052), pipMat);
  pip.position.y = 2.06; kok.add(pip);

  kok.scale.setScalar(olcek);
  kok.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  /* ───────── pozlar ───────── */
  const POZ = { AYAKTA: 0, OTURUR: 1, YURUR: 2, LANGIRT: 3, KONSOL: 4,
                KAHVE: 5, SOHBET: 6, TELEFON: 7 };
  let poz = POZ.AYAKTA, faz = Math.random() * 6.28;
  const ritim = .86 + Math.random() * .3;   // herkes aynı tempoda kıpırdamasın

  function pozVer(p) { poz = p; }

  function guncelle(dt, durum, hiz = 0) {
    faz += dt * ritim * (poz === POZ.YURUR ? 9 : poz === POZ.LANGIRT ? 5.5 : 2.2);
    kumanda.visible = poz === POZ.KONSOL;
    kupaG.visible   = poz === POZ.KAHVE;
    telefon.visible = poz === POZ.TELEFON;
    kalca.rotation.z = 0; elSag.rotation.x = 0;

    if (poz === POZ.LANGIRT) {
      // ayakta, öne eğik, iki kol çubukları tutuyor, gövde sağa sola savruluyor
      const s = Math.sin(faz), h = Math.sin(faz * 2.6);
      kalca.position.y = .92 - .018;
      kalca.rotation.z = s * .07;
      govde.rotation.x = .2;
      bacakSol.kalcaG.rotation.x = .12 + s * .07;
      bacakSag.kalcaG.rotation.x = .12 - s * .07;
      bacakSol.diz.rotation.x = bacakSag.diz.rotation.x = .1;
      kolSol.omuzG.rotation.x = -.52 + h * .14;
      kolSag.omuzG.rotation.x = -.52 - h * .14;
      kolSol.dirsek.rotation.x = -.58; kolSag.dirsek.rotation.x = -.58;
      kolSol.omuzG.rotation.z = .3; kolSag.omuzG.rotation.z = -.3;
      kafaG.rotation.x = .22;
    } else if (poz === POZ.KONSOL) {
      // kanepede, arkaya yaslanmış, kumanda elinde, başparmaklar oynuyor
      const h = Math.sin(faz * 3.1);
      kalca.position.y = .52;
      bacakSol.kalcaG.rotation.x = -1.28; bacakSag.kalcaG.rotation.x = -1.34;
      bacakSol.diz.rotation.x = 1.18; bacakSag.diz.rotation.x = 1.24;
      govde.rotation.x = -.2;
      kolSol.omuzG.rotation.x = -.78 + h * .05;
      kolSag.omuzG.rotation.x = -.78 - h * .05;
      kolSol.dirsek.rotation.x = -.72; kolSag.dirsek.rotation.x = -.72;
      kolSol.omuzG.rotation.z = .26; kolSag.omuzG.rotation.z = -.26;
      kafaG.rotation.x = .1;
    } else if (poz === POZ.KAHVE) {
      // ayakta, ara ara kupayı ağzına götürüyor
      const r = Math.max(0, Math.sin(faz * .5));
      kalca.position.y = .92 + Math.sin(faz * .6) * .006;
      kalca.rotation.z = Math.sin(faz * .35) * .03;
      bacakSol.kalcaG.rotation.x = bacakSag.kalcaG.rotation.x = 0;
      bacakSol.diz.rotation.x = bacakSag.diz.rotation.x = 0;
      govde.rotation.x = 0;
      kolSag.omuzG.rotation.x = -.26 - r * .92;
      kolSag.dirsek.rotation.x = -.52 - r * 1.42;
      kolSag.omuzG.rotation.z = -.2;
      elSag.rotation.x = -(kolSag.omuzG.rotation.x + kolSag.dirsek.rotation.x) - .2;  // kupa dik dursun
      kolSol.omuzG.rotation.x = .03; kolSol.dirsek.rotation.x = -.22;
      kolSol.omuzG.rotation.z = .15;
      kafaG.rotation.x = -r * .12;
    } else if (poz === POZ.SOHBET) {
      // karşısındakine dönük, eliyle anlatıyor
      const s = Math.sin(faz * .9), j = Math.sin(faz * 1.7);
      kalca.position.y = .92 + Math.abs(s) * .008;
      kalca.rotation.z = s * .035;
      bacakSol.kalcaG.rotation.x = bacakSag.kalcaG.rotation.x = 0;
      bacakSol.diz.rotation.x = bacakSag.diz.rotation.x = 0;
      govde.rotation.x = .03;
      kolSag.omuzG.rotation.x = -.45 - j * .3;
      kolSag.dirsek.rotation.x = -1.0 - j * .25;
      kolSag.omuzG.rotation.z = -.32;
      kolSol.omuzG.rotation.x = .04; kolSol.dirsek.rotation.x = -.2;
      kolSol.omuzG.rotation.z = .16;
      kafaG.rotation.x = .05 + j * .06;
    } else if (poz === POZ.TELEFON) {
      // iki el önde, başı telefona eğik
      const t = Math.sin(faz * 2.4);
      kalca.position.y = .92 + Math.sin(faz * .5) * .005;
      kalca.rotation.z = Math.sin(faz * .3) * .025;
      bacakSol.kalcaG.rotation.x = bacakSag.kalcaG.rotation.x = 0;
      bacakSol.diz.rotation.x = bacakSag.diz.rotation.x = 0;
      govde.rotation.x = .05;
      kolSag.omuzG.rotation.x = -.85; kolSag.dirsek.rotation.x = -1.3 + t * .035;
      kolSol.omuzG.rotation.x = -.8;  kolSol.dirsek.rotation.x = -1.25;
      kolSag.omuzG.rotation.z = -.28; kolSol.omuzG.rotation.z = .28;
      elSag.rotation.x = -(kolSag.omuzG.rotation.x + kolSag.dirsek.rotation.x) + 1.15;
      kafaG.rotation.x = .34;
    } else if (poz === POZ.OTURUR) {
      kalca.position.y = .50;
      bacakSol.kalcaG.rotation.x = bacakSag.kalcaG.rotation.x = -1.48;
      bacakSol.diz.rotation.x = bacakSag.diz.rotation.x = 1.52;
      govde.rotation.x = -.06;
      const yaz = (durum === DURUM.CALISIYOR || durum === DURUM.TOPLANTI);
      const t = yaz ? Math.sin(faz * 3.4) * .09 : 0;
      // omuz -.95 / dirsek -.62: önkol yatay, eller masa yüksekliğinde
      kolSol.omuzG.rotation.x = -.95 + t;
      kolSag.omuzG.rotation.x = -.95 - t;
      kolSol.dirsek.rotation.x = kolSag.dirsek.rotation.x = -.62;
      kolSol.omuzG.rotation.z = .12; kolSag.omuzG.rotation.z = -.12;
    } else if (poz === POZ.YURUR) {
      kalca.position.y = .92 + Math.abs(Math.sin(faz)) * .022;
      const s = Math.sin(faz) * .52;
      bacakSol.kalcaG.rotation.x = s;
      bacakSag.kalcaG.rotation.x = -s;
      bacakSol.diz.rotation.x = Math.max(0, -s) * .9;
      bacakSag.diz.rotation.x = Math.max(0, s) * .9;
      kolSol.omuzG.rotation.x = -s * .62;
      kolSag.omuzG.rotation.x = s * .62;
      kolSol.dirsek.rotation.x = kolSag.dirsek.rotation.x = -.3;
      kolSol.omuzG.rotation.z = .1; kolSag.omuzG.rotation.z = -.1;
      govde.rotation.x = .04;
    } else {
      kalca.position.y = .92 + Math.sin(faz * .6) * .006;
      bacakSol.kalcaG.rotation.x = bacakSag.kalcaG.rotation.x = 0;
      bacakSol.diz.rotation.x = bacakSag.diz.rotation.x = 0;
      const b = Math.sin(faz * .7) * .05;
      kolSol.omuzG.rotation.x = b; kolSag.omuzG.rotation.x = -b;
      kolSol.dirsek.rotation.x = kolSag.dirsek.rotation.x = -.18;
      kolSol.omuzG.rotation.z = .14; kolSag.omuzG.rotation.z = -.14;
      govde.rotation.x = 0;
    }

    // kafa: hata halinde öne düşer; oyun pozlarında kendi açısı korunur
    if (poz === POZ.AYAKTA || poz === POZ.OTURUR || poz === POZ.YURUR)
      kafaG.rotation.x = durum === DURUM.HATA ? .3 : Math.sin(faz * .4) * .035;

    const r = DURUM_RENK[durum] ?? 0x8c94a8;
    pipMat.color.setHex(r); pipMat.emissive.setHex(r);
    pip.visible = durum !== DURUM.GELMEDI && durum !== DURUM.CIKTI;
    const oturuyor = poz === POZ.OTURUR || poz === POZ.KONSOL;
    pip.position.y = (oturuyor ? 1.64 : 2.06) + Math.sin(faz * .9) * .03;
  }

  return { kok, pozVer, guncelle, POZ, pip };
}

/** Hover/seçim etiketi — tembel üretilir. */
export function etiketYap(ad, altSatir, renk) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const x = c.getContext('2d');
  const r = 14, w = 512, h = altSatir ? 112 : 70;
  x.fillStyle = 'rgba(13,16,23,.93)';
  x.beginPath(); x.roundRect(4, 4, w - 8, h, r); x.fill();
  x.strokeStyle = '#' + renk.toString(16).padStart(6, '0') + 'aa';
  x.lineWidth = 3; x.stroke();
  x.fillStyle = '#' + renk.toString(16).padStart(6, '0');
  x.font = '600 34px ui-sans-serif, system-ui, sans-serif';
  x.fillText(ad, 24, 48);
  if (altSatir) {
    x.fillStyle = '#9aa3b5'; x.font = '26px ui-sans-serif, system-ui, sans-serif';
    x.fillText(altSatir, 24, 90);
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const sp = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  sp.scale.set(1.9, .48, 1); sp.renderOrder = 999;
  return sp;
}
