// Prosedürel ofis mobilyası — üçüncü parti varlık yok, hepsi kodla üretiliyor.
// Ölçüler metre cinsinden ve gerçek: masa 1.45×0.72×0.73 m, insan 1.75 m.
import * as T from 'three';

/* ───────────────── paylaşılan malzemeler ───────────────── */
const M = {
  hali:     new T.MeshStandardMaterial({ color: 0x3e4352, roughness: .96 }),
  haliKoyu: new T.MeshStandardMaterial({ color: 0x343846, roughness: .97 }),
  duvar:    new T.MeshStandardMaterial({ color: 0xd9dbe2, roughness: .92 }),
  supurge:  new T.MeshStandardMaterial({ color: 0x9aa0ad, roughness: .7 }),
  masaUst:  new T.MeshStandardMaterial({ color: 0xc9a882, roughness: .55 }),
  masaKoyu: new T.MeshStandardMaterial({ color: 0x4a4f5c, roughness: .6, metalness: .25 }),
  metal:    new T.MeshStandardMaterial({ color: 0x8e949f, roughness: .35, metalness: .85 }),
  metalKoy: new T.MeshStandardMaterial({ color: 0x33373f, roughness: .45, metalness: .6 }),
  plastik:  new T.MeshStandardMaterial({ color: 0x23262d, roughness: .62 }),
  kumas:    new T.MeshStandardMaterial({ color: 0x2f3440, roughness: .95 }),
  beyaz:    new T.MeshStandardMaterial({ color: 0xf2f4f7, roughness: .5 }),
  kagit:    new T.MeshStandardMaterial({ color: 0xfafafa, roughness: .9 }),
  cam:      new T.MeshPhysicalMaterial({ color: 0xbcd8e6, transmission: .9, opacity: .3,
              transparent: true, roughness: .08, thickness: .02, metalness: 0 }),
  saksi:    new T.MeshStandardMaterial({ color: 0xa5674a, roughness: .85 }),
  toprak:   new T.MeshStandardMaterial({ color: 0x3a2d22, roughness: 1 }),
  yaprak:   new T.MeshStandardMaterial({ color: 0x4e8f5f, roughness: .78, side: T.DoubleSide }),
  yaprak2:  new T.MeshStandardMaterial({ color: 0x3f7a4e, roughness: .8, side: T.DoubleSide }),
  tavanLed: new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4e0, emissiveIntensity: 1.5 }),
  kahve:    new T.MeshStandardMaterial({ color: 0x2b2024, roughness: .5, metalness: .3 }),
  ahsap:    new T.MeshStandardMaterial({ color: 0x8a6240, roughness: .7 }),
};

/* ───────────────── ekran dokuları ───────────────── */
function ekranDoku(tip) {
  const c = document.createElement('canvas'); c.width = 320; c.height = 200;
  const x = c.getContext('2d');
  x.fillStyle = '#10131a'; x.fillRect(0, 0, 320, 200);
  if (tip === 0) {                                   // terminal
    x.font = '11px monospace';
    for (let i = 0; i < 14; i++) {
      x.fillStyle = i % 5 === 0 ? '#5BC98B' : '#7f8898';
      x.fillText('›'.repeat(i % 2 ? 1 : 2) + ' ' + 'x'.repeat(0), 10, 18 + i * 13);
      x.fillStyle = ['#8fb4d9', '#c7cfdd', '#5BC98B', '#d9a05b'][i % 4];
      x.fillRect(22, 11 + i * 13, 40 + ((i * 53) % 200), 6);
    }
  } else if (tip === 1) {                            // grafik
    x.fillStyle = '#171b24'; x.fillRect(8, 8, 304, 184);
    x.strokeStyle = '#2b3240'; for (let i = 1; i < 5; i++) {
      x.beginPath(); x.moveTo(16, 24 + i * 32); x.lineTo(304, 24 + i * 32); x.stroke();
    }
    const bars = [40, 85, 60, 120, 95, 140, 110];
    bars.forEach((b, i) => { x.fillStyle = '#4FC3F7'; x.fillRect(28 + i * 40, 176 - b, 24, b); });
  } else if (tip === 2) {                            // tablo
    for (let r = 0; r < 9; r++) for (let col = 0; col < 5; col++) {
      x.fillStyle = r === 0 ? '#2b3240' : (r % 2 ? '#161a22' : '#1b2029');
      x.fillRect(8 + col * 61, 8 + r * 21, 59, 19);
      if (r > 0) { x.fillStyle = '#6f7889'; x.fillRect(14 + col * 61, 15 + r * 21, 20 + ((r * col * 7) % 26), 5); }
    }
  } else {                                           // doküman
    x.fillStyle = '#f6f7f9'; x.fillRect(40, 6, 240, 188);
    x.fillStyle = '#2b3240'; x.fillRect(56, 22, 120, 9);
    x.fillStyle = '#aeb6c4';
    for (let i = 0; i < 11; i++) x.fillRect(56, 44 + i * 13, 170 - ((i * 31) % 70), 5);
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
const EKRANLAR = [0, 1, 2, 3].map(i => new T.MeshStandardMaterial({
  map: ekranDoku(i), emissiveMap: ekranDoku(i), emissive: 0xffffff, emissiveIntensity: .85, roughness: .25,
}));

/* ───────────────── halı dokusu ───────────────── */
function haliDoku() {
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

/* ───────────────── parçalar ───────────────── */
const kutu = (w, h, d, m) => new T.Mesh(new T.BoxGeometry(w, h, d), m);
const sil  = (r1, r2, h, m, s = 16) => new T.Mesh(new T.CylinderGeometry(r1, r2, h, s), m);

/** Monitör: ayak, boyun, panel, çerçeve ve ışıyan ekran. */
export function monitor(genislik = .56) {
  const g = new T.Group();
  const taban = sil(.11, .13, .018, M.metalKoy, 24); taban.position.y = .009; g.add(taban);
  const boyun = kutu(.045, .19, .035, M.metalKoy); boyun.position.y = .11; g.add(boyun);
  const h = genislik * .6;
  const panel = kutu(genislik, h, .022, M.plastik); panel.position.set(0, .2 + h / 2, 0); g.add(panel);
  const ekran = new T.Mesh(new T.PlaneGeometry(genislik - .035, h - .035), EKRANLAR[(Math.random() * 4) | 0]);
  ekran.position.set(0, .2 + h / 2, .013); g.add(ekran);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/** Klavye + fare + kupa + kağıt yığını. */
export function masaUstu() {
  const g = new T.Group();
  const kl = kutu(.42, .016, .14, M.plastik); kl.position.set(0, .008, .22); g.add(kl);
  const tus = kutu(.38, .004, .11, new T.MeshStandardMaterial({ color: 0x3a3f49, roughness: .8 }));
  tus.position.set(0, .018, .22); g.add(tus);
  const fare = kutu(.055, .025, .09, M.plastik); fare.position.set(.31, .013, .22); g.add(fare);

  const kupa = sil(.038, .034, .095, M.beyaz, 18); kupa.position.set(-.36, .048, .16); g.add(kupa);
  const kulp = new T.Mesh(new T.TorusGeometry(.028, .007, 8, 14), M.beyaz);
  kulp.position.set(-.408, .055, .16); kulp.rotation.y = Math.PI / 2; g.add(kulp);

  for (let i = 0; i < 3; i++) {
    const k = kutu(.21, .004, .29, M.kagit);
    k.position.set(.42, .003 + i * .005, -.02); k.rotation.y = (Math.random() - .5) * .18; g.add(k);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/** Çalışma masası — olcu, modelin büyüklüğüne göre gelir. */
export function masa(olcu = 1) {
  const g = new T.Group();
  const w = 1.45 * olcu, d = .72, h = .73;
  const ust = kutu(w, .035, d, M.masaUst); ust.position.y = h; g.add(ust);
  const kenar = kutu(w + .01, .012, d + .01, M.masaKoyu); kenar.position.y = h - .024; g.add(kenar);
  [-1, 1].forEach(s => {
    const bacak = kutu(.05, h - .04, d - .08, M.metal);
    bacak.position.set(s * (w / 2 - .07), (h - .04) / 2, 0); g.add(bacak);
    const ayak = kutu(.09, .022, d - .04, M.metalKoy);
    ayak.position.set(s * (w / 2 - .07), .011, 0); g.add(ayak);
  });
  const kablo = kutu(w - .3, .07, .12, M.metalKoy); kablo.position.set(0, h - .16, -d / 2 + .1); g.add(kablo);
  g.add(monitor(.56 * Math.min(olcu, 1.08)));
  g.children[g.children.length - 1].position.y = h + .018;
  const ust2 = masaUstu(); ust2.position.y = h + .018; g.add(ust2);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/** Ofis koltuğu: oturak, sırtlık, kolçak, kolon, 5 ayak, tekerlek. */
export function koltuk(renk = 0x2f3440) {
  const g = new T.Group();
  const kum = new T.MeshStandardMaterial({ color: renk, roughness: .94 });
  const oturak = kutu(.46, .09, .44, kum); oturak.position.y = .45; g.add(oturak);
  const sirt = kutu(.44, .52, .075, kum); sirt.position.set(0, .74, -.2);
  sirt.rotation.x = -.14; g.add(sirt);
  [-1, 1].forEach(s => {
    const kol = kutu(.045, .02, .3, M.plastik); kol.position.set(s * .25, .6, -.02); g.add(kol);
    const dik = kutu(.035, .14, .04, M.plastik); dik.position.set(s * .25, .53, .06); g.add(dik);
  });
  const kolon = sil(.035, .045, .33, M.metal, 12); kolon.position.y = .265; g.add(kolon);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const ayak = kutu(.3, .028, .055, M.metalKoy);
    ayak.position.set(Math.cos(a) * .15, .09, Math.sin(a) * .15);
    ayak.rotation.y = -a; g.add(ayak);
    const tk = new T.Mesh(new T.SphereGeometry(.032, 10, 8), M.plastik);
    tk.position.set(Math.cos(a) * .29, .034, Math.sin(a) * .29); g.add(tk);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/** Saksı bitkisi — gövde + eğimli yapraklar. */
export function bitki(olcek = 1) {
  const g = new T.Group();
  const p = sil(.19, .15, .34, M.saksi, 18); p.position.y = .17; g.add(p);
  const t = sil(.17, .17, .03, M.toprak, 18); t.position.y = .34; g.add(t);
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + Math.random() * .4;
    const boy = .42 + Math.random() * .4;
    const y = new T.Mesh(new T.PlaneGeometry(.16, boy), i % 2 ? M.yaprak : M.yaprak2);
    y.position.set(Math.cos(a) * .1, .36 + boy / 2, Math.sin(a) * .1);
    y.rotation.set((Math.random() * .5) - .1, a, Math.cos(a) * .42);
    g.add(y);
  }
  g.scale.setScalar(olcek);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/** Kahve makinesi + fincanlar. */
export function kahveMakinesi() {
  const g = new T.Group();
  const govde = kutu(.42, .62, .4, M.kahve); govde.position.y = .31; g.add(govde);
  const ust = kutu(.44, .06, .42, M.metalKoy); ust.position.y = .64; g.add(ust);
  const ekr = new T.Mesh(new T.PlaneGeometry(.17, .09),
    new T.MeshStandardMaterial({ color: 0x1a2a22, emissive: 0x2f8f5f, emissiveIntensity: .8 }));
  ekr.position.set(0, .5, .201); g.add(ekr);
  const bos = kutu(.3, .2, .16, M.metalKoy); bos.position.set(0, .14, .14); g.add(bos);
  const tabla = kutu(.3, .02, .2, M.metal); tabla.position.set(0, .05, .14); g.add(tabla);
  [-.07, .07].forEach(x => {
    const f = sil(.035, .028, .07, M.beyaz, 14); f.position.set(x, .095, .14); g.add(f);
  });
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/** Dosya dolabı. */
export function dolap() {
  const g = new T.Group();
  const govde = kutu(.46, 1.05, .5, M.masaKoyu); govde.position.y = .525; g.add(govde);
  for (let i = 0; i < 3; i++) {
    const ck = kutu(.42, .3, .012, new T.MeshStandardMaterial({ color: 0x565c69, roughness: .6 }));
    ck.position.set(0, .2 + i * .33, .253); g.add(ck);
    const kol = kutu(.14, .022, .02, M.metal); kol.position.set(0, .2 + i * .33, .265); g.add(kol);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/** Beyaz tahta — üstünde karalamalar. */
export function beyazTahta() {
  const g = new T.Group();
  const cerceve = kutu(2.1, 1.2, .05, M.metal); cerceve.position.y = 1.55; g.add(cerceve);
  const c = document.createElement('canvas'); c.width = 420; c.height = 240;
  const x = c.getContext('2d'); x.fillStyle = '#fbfcfd'; x.fillRect(0, 0, 420, 240);
  x.lineWidth = 3; x.strokeStyle = '#3b6fb5';
  x.strokeRect(30, 30, 110, 60); x.strokeRect(170, 30, 110, 60); x.strokeRect(100, 140, 110, 60);
  x.beginPath(); x.moveTo(85, 90); x.lineTo(150, 140); x.moveTo(225, 90); x.lineTo(170, 140); x.stroke();
  x.strokeStyle = '#c0504d'; x.beginPath(); x.moveTo(300, 150); x.lineTo(390, 110); x.stroke();
  const d = new T.CanvasTexture(c); d.colorSpace = T.SRGBColorSpace;
  const yuzey = new T.Mesh(new T.PlaneGeometry(2, 1.1), new T.MeshStandardMaterial({ map: d, roughness: .3 }));
  yuzey.position.set(0, 1.55, .027); g.add(yuzey);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/** Toplantı masası + etrafına koltuklar. */
export function toplantiMasasi(w = 3.4, d = 1.6) {
  const g = new T.Group();
  const ust = new T.Mesh(new T.CylinderGeometry(1, 1, .055, 36), M.ahsap);
  ust.scale.set(w / 2, 1, d / 2); ust.position.y = .74; g.add(ust);
  const kenar = new T.Mesh(new T.CylinderGeometry(1, 1, .02, 36), M.masaKoyu);
  kenar.scale.set(w / 2 + .01, 1, d / 2 + .01); kenar.position.y = .712; g.add(kenar);
  const kolon = sil(.1, .14, .7, M.metalKoy, 16); kolon.position.y = .35; g.add(kolon);
  const ayak = new T.Mesh(new T.CylinderGeometry(.55, .55, .035, 24), M.metalKoy);
  ayak.scale.set(1, 1, .6); ayak.position.y = .017; g.add(ayak);
  // masa üstü: dizüstü ve bardaklar
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + .4;
    const dz = kutu(.33, .015, .23, M.metal);
    dz.position.set(Math.cos(a) * w * .3, .775, Math.sin(a) * d * .3); dz.rotation.y = -a; g.add(dz);
    const ek = kutu(.33, .22, .012, M.plastik);
    ek.position.set(Math.cos(a) * w * .3, .885, Math.sin(a) * d * .3 - .1);
    ek.rotation.set(-.25, -a, 0); g.add(ek);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/** Kanepe (lounge). */
export function kanepe() {
  const g = new T.Group();
  const km = new T.MeshStandardMaterial({ color: 0x47506b, roughness: .95 });
  const otur = kutu(1.9, .34, .82, km); otur.position.y = .3; g.add(otur);
  const sirt = kutu(1.9, .5, .2, km); sirt.position.set(0, .62, -.31); g.add(sirt);
  [-1, 1].forEach(s => { const k = kutu(.2, .42, .82, km); k.position.set(s * .85, .5, 0); g.add(k); });
  for (let i = -1; i <= 1; i += 2) {
    const y = kutu(.5, .12, .5, new T.MeshStandardMaterial({ color: 0x8a93b5, roughness: .9 }));
    y.position.set(i * .42, .52, .05); y.rotation.y = i * .2; g.add(y);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/* ───────────────── mola odası ───────────────── */

function langirtSaha() {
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

/** Langırt masası — saha, 8 çubuk, oyuncu figürleri, kollar, skor sayacı. */
export function langirt() {
  const g = new T.Group();
  const W = 1.44, D = .78, H = .76;
  const mKirmizi = new T.MeshStandardMaterial({ color: 0xc0392b, roughness: .5 });
  const mMavi    = new T.MeshStandardMaterial({ color: 0x2b6cb0, roughness: .5 });
  const mKrom    = new T.MeshStandardMaterial({ color: 0xb9bec7, roughness: .22, metalness: .9 });

  const govde = kutu(W, .22, D, M.ahsap); govde.position.y = H + .11; g.add(govde);
  const saha = new T.Mesh(new T.PlaneGeometry(W - .12, D - .1),
    new T.MeshStandardMaterial({ map: langirtSaha(), roughness: .72 }));
  saha.rotation.x = -Math.PI / 2; saha.position.y = H + .221; g.add(saha);

  [-1, 1].forEach(s => {
    const b = kutu(.055, .11, D, M.ahsap); b.position.set(s * (W / 2 - .025), H + .27, 0); g.add(b);
    const c = kutu(W, .11, .055, M.ahsap); c.position.set(0, H + .27, s * (D / 2 - .025)); g.add(c);
  });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const l = kutu(.1, H, .1, M.metalKoy);
    l.position.set(sx * (W / 2 - .13), H / 2, sz * (D / 2 - .12)); g.add(l);
  });

  // 8 çubuk: dönüşümlü kırmızı/mavi, üstünde oyuncu figürleri
  for (let i = 0; i < 8; i++) {
    const px = -W / 2 + .2 + i * ((W - .4) / 7);
    const cubuk = sil(.016, .016, D + .56, mKrom, 10);
    cubuk.rotation.x = Math.PI / 2; cubuk.position.set(px, H + .3, 0); g.add(cubuk);
    [-1, 1].forEach(s => {
      const kol = sil(.028, .028, .1, M.plastik, 10);
      kol.rotation.x = Math.PI / 2; kol.position.set(px, H + .3, s * (D / 2 + .23)); g.add(kol);
    });
    const renk = i % 2 ? mMavi : mKirmizi;
    const adet = (i === 0 || i === 7) ? 1 : (i === 1 || i === 6 ? 2 : 3);
    for (let f = 0; f < adet; f++) {
      const pz = (f - (adet - 1) / 2) * (D / (adet + .6));
      const govdeF = kutu(.035, .085, .05, renk); govdeF.position.set(px, H + .265, pz); g.add(govdeF);
      const bacakF = kutu(.028, .06, .07, renk); bacakF.position.set(px, H + .232, pz); g.add(bacakF);
      const kafaF = new T.Mesh(new T.SphereGeometry(.023, 10, 8), M.beyaz);
      kafaF.position.set(px, H + .322, pz); g.add(kafaF);
    }
  }
  // skor sayacı
  [-1, 1].forEach(s => {
    const kutucuk = kutu(.2, .07, .03, M.metalKoy);
    kutucuk.position.set(s * .42, H + .34, D / 2 + .03); g.add(kutucuk);
    for (let i = 0; i < 3; i++) {
      const b = sil(.018, .018, .028, M.beyaz, 10);
      b.rotation.x = Math.PI / 2; b.position.set(s * .42 - .05 + i * .05, H + .34, D / 2 + .05); g.add(b);
    }
  });
  // top
  const top = new T.Mesh(new T.SphereGeometry(.018, 12, 10),
    new T.MeshStandardMaterial({ color: 0xf2f2f2, roughness: .4 }));
  top.position.set(.12, H + .24, -.1); g.add(top);

  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

function oyunEkrani() {
  const c = document.createElement('canvas'); c.width = 480; c.height = 270;
  const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 270);
  gr.addColorStop(0, '#1b2b5e'); gr.addColorStop(.55, '#3d2a6b'); gr.addColorStop(1, '#101425');
  x.fillStyle = gr; x.fillRect(0, 0, 480, 270);
  x.fillStyle = '#2a3a1d'; x.fillRect(0, 196, 480, 74);          // zemin
  x.strokeStyle = '#5a7a3a'; x.lineWidth = 2;
  for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(i * 60, 200); x.lineTo(i * 60 - 70, 270); x.stroke(); }
  x.fillStyle = '#0d1020';                                        // tepeler
  x.beginPath(); x.moveTo(0, 196); x.lineTo(90, 128); x.lineTo(180, 196); x.fill();
  x.beginPath(); x.moveTo(150, 196); x.lineTo(260, 112); x.lineTo(370, 196); x.fill();
  x.fillStyle = '#ffd166'; x.beginPath(); x.arc(390, 72, 26, 0, 6.28); x.fill();
  x.fillStyle = '#e8ecf5'; x.font = 'bold 20px system-ui';        // HUD
  x.fillText('P1  128 450', 18, 32);
  x.fillStyle = '#5BC98B'; x.fillRect(18, 44, 150, 10);
  x.fillStyle = '#E5635F'; x.fillRect(312, 44, 150, 10);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

/** Duvara dayalı TV + medya ünitesi + oyun konsolu + kumandalar. */
export function tvKosesi() {
  const g = new T.Group();
  const unite = kutu(1.9, .46, .44, M.masaKoyu); unite.position.y = .23; g.add(unite);
  for (let i = -1; i <= 1; i += 2) {
    const kapak = kutu(.82, .34, .015, new T.MeshStandardMaterial({ color: 0x565c69, roughness: .6 }));
    kapak.position.set(i * .46, .23, .223); g.add(kapak);
    const kol = kutu(.2, .018, .02, M.metal); kol.position.set(i * .46, .23, .236); g.add(kol);
  }
  // konsol + disk yuvası + ışık
  const konsol = kutu(.34, .07, .26, M.plastik); konsol.position.set(.56, .5, 0); g.add(konsol);
  const serit = kutu(.34, .012, .02, new T.MeshStandardMaterial({
    color: 0x3aa0ff, emissive: 0x3aa0ff, emissiveIntensity: 2.2 }));
  serit.position.set(.56, .5, .13); g.add(serit);
  // kumandalar
  [-.2, -.02].forEach((x, i) => {
    const k = kutu(.14, .035, .09, M.plastik); k.position.set(x, .485, .06);
    k.rotation.y = i ? .3 : -.2; g.add(k);
    const cb = new T.Mesh(new T.SphereGeometry(.014, 8, 6), M.metalKoy);
    cb.position.set(x + .03, .505, .06); g.add(cb);
  });
  // TV
  const ayak = kutu(.3, .05, .22, M.metalKoy); ayak.position.set(0, .485, 0); g.add(ayak);
  const boyun = kutu(.09, .22, .05, M.metalKoy); boyun.position.set(0, .6, 0); g.add(boyun);
  const panel = kutu(1.62, .94, .045, M.plastik); panel.position.set(0, 1.18, 0); g.add(panel);
  const ekran = new T.Mesh(new T.PlaneGeometry(1.56, .88),
    new T.MeshStandardMaterial({ map: oyunEkrani(), emissiveMap: oyunEkrani(),
      emissive: 0xffffff, emissiveIntensity: 1.15, roughness: .22 }));
  ekran.position.set(0, 1.18, .025); g.add(ekran);
  const isik = new T.PointLight(0x7aa8ff, 5, 5.5, 2); isik.position.set(0, 1.2, .9); g.add(isik);

  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/** Sehpa — üstünde kupalar ve dergi. */
export function sehpa() {
  const g = new T.Group();
  const ust = kutu(1.0, .05, .52, M.ahsap); ust.position.y = .42; g.add(ust);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const l = sil(.022, .022, .42, M.metalKoy, 10);
    l.position.set(sx * .42, .21, sz * .19); g.add(l);
  });
  const dergi = kutu(.24, .01, .32, M.kagit); dergi.position.set(-.2, .45, 0);
  dergi.rotation.y = .22; g.add(dergi);
  [[.22, .06], [.34, -.1]].forEach(([x, z]) => {
    const k = sil(.036, .032, .09, M.beyaz, 14); k.position.set(x, .49, z); g.add(k);
  });
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

function cikisDoku() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 96;
  const x = c.getContext('2d');
  x.fillStyle = '#0d241a'; x.fillRect(0, 0, 256, 96);
  x.fillStyle = '#48e08a'; x.font = 'bold 54px system-ui';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('ÇIKIŞ', 128, 52);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

const KAPI_CAM = new T.MeshPhysicalMaterial({
  color: 0xdce9f2, transmission: .94, opacity: .45, transparent: true,
  roughness: .05, thickness: .01, ior: 1.2, metalness: 0 });

/** Çift kanatlı cam ofis kapısı; sol kanat içeri açık durur. */
export function kapi(w = 1.5, h = 2.2) {
  const g = new T.Group();

  // kasa
  [-1, 1].forEach(sx => {
    const p = kutu(.09, h + .1, .18, M.metal);
    p.position.set(sx * (w / 2 + .045), (h + .1) / 2, 0); g.add(p);
  });
  const ustKasa = kutu(w + .18, .1, .18, M.metal);
  ustKasa.position.set(0, h + .05, 0); g.add(ustKasa);

  // eşik
  const esik = kutu(w + .18, .015, .2, M.metalKoy); esik.position.y = .0075; g.add(esik);

  const kanat = (sx, aci) => {
    const kok = new T.Group();
    kok.position.set(sx * (w / 2 - .015), 0, 0);
    kok.rotation.y = sx * aci;                     // içeri açılır
    const kw = w / 2 - .035, ic = -sx;             // kanat menteşeden içeri uzanır
    const cita = (gen, yuk, px, py) => {
      const b = kutu(gen, yuk, .055, M.metal); b.position.set(px, py, 0); kok.add(b);
    };
    cita(.055, h, ic * .028, h / 2);               // menteşe tarafı
    cita(.055, h, ic * (kw - .028), h / 2);        // kulp tarafı
    [.035, h - .035].forEach(py => cita(kw, .07, ic * kw / 2, py));
    const c = new T.Mesh(new T.BoxGeometry(kw - .11, h - .16, .014), KAPI_CAM);
    c.position.set(ic * kw / 2, h / 2, 0); kok.add(c);
    const kulp = sil(.017, .017, .36, M.metal, 10);
    kulp.position.set(ic * (kw - .1), 1.06, .055); kok.add(kulp);
    const kulp2 = kulp.clone(); kulp2.position.z = -.055; kok.add(kulp2);
    return kok;
  };
  g.add(kanat(-1, .66));   // sol kanat açık duruyor
  g.add(kanat(1, .05));

  g.traverse(o => { if (o.isMesh && o.material !== KAPI_CAM) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/* ───────────────── oda ───────────────── */
export function odaKur(scene, ODA, bolgeler, kapiYeri) {
  const kok = new T.Group();

  const zemin = new T.Mesh(new T.PlaneGeometry(ODA.x, ODA.z),
    new T.MeshStandardMaterial({ map: haliDoku(), roughness: .97 }));
  zemin.rotation.x = -Math.PI / 2;
  zemin.position.set(ODA.x / 2, 0, ODA.z / 2);
  zemin.receiveShadow = true; kok.add(zemin);

  // departman halıları — zeminden 1 mm yukarıda
  for (const k in bolgeler) {
    const b = bolgeler[k], [x0, z0, x1, z1] = b.zone;
    const h = new T.Mesh(new T.PlaneGeometry(x1 - x0 + .5, z1 - z0 + .5),
      new T.MeshStandardMaterial({ color: b.renk, roughness: .98, transparent: true, opacity: .2 }));
    h.rotation.x = -Math.PI / 2;
    h.position.set((x0 + x1) / 2, .004, (z0 + z1) / 2);
    h.receiveShadow = true; kok.add(h);
  }

  // duvarlar (iki arka duvar) + süpürgelik
  const duvarYap = (w, x, z, ry) => {
    const d = kutu(w, ODA.h, .14, M.duvar);
    d.position.set(x, ODA.h / 2, z); d.rotation.y = ry;
    d.receiveShadow = true; kok.add(d);
    const s = kutu(w, .1, .17, M.supurge);
    s.position.set(x, .05, z); s.rotation.y = ry; kok.add(s);
  };
  duvarYap(ODA.x, ODA.x / 2, -.07, 0);

  // sol duvar kapı boşluğu bırakacak şekilde iki parça, üstünde kiriş
  const KW = 1.5, KH = 2.2, KZ = kapiYeri.z;
  duvarYap(KZ - KW / 2, -.07, (KZ - KW / 2) / 2, Math.PI / 2);
  duvarYap(ODA.z - KZ - KW / 2, -.07, (KZ + KW / 2 + ODA.z) / 2, Math.PI / 2);
  const kiris = kutu(KW, ODA.h - KH, .14, M.duvar);
  kiris.position.set(-.07, (ODA.h + KH) / 2, KZ);
  kiris.rotation.y = Math.PI / 2; kiris.receiveShadow = true; kok.add(kiris);

  const kp = kapi(KW, KH);
  kp.position.set(-.07, 0, KZ); kp.rotation.y = Math.PI / 2; kok.add(kp);

  // kapının dışı: camdan kara boşluk değil, aydınlık bir koridor görünsün
  const koridorDuvar = kutu(.12, 2.8, 3.4, new T.MeshStandardMaterial({
    color: 0xc2cad6, emissive: 0x97a2b2, emissiveIntensity: .5, roughness: .92 }));
  koridorDuvar.position.set(-1.7, 1.4, KZ); kok.add(koridorDuvar);
  const koridorZemin = new T.Mesh(new T.PlaneGeometry(1.7, 3.4),
    new T.MeshStandardMaterial({ color: 0x79808d, roughness: .96 }));
  koridorZemin.rotation.x = -Math.PI / 2;
  koridorZemin.position.set(-.85, .003, KZ); kok.add(koridorZemin);
  const koridorIsik = new T.PointLight(0xe4ecf7, 7, 7.5, 2);
  koridorIsik.position.set(-.95, 2.3, KZ); kok.add(koridorIsik);

  // çıkış tabelası
  const tabela = kutu(.52, .21, .05, M.metalKoy);
  tabela.position.set(.04, 2.46, KZ); tabela.rotation.y = Math.PI / 2; kok.add(tabela);
  const yazi = new T.Mesh(new T.PlaneGeometry(.46, .17),
    new T.MeshStandardMaterial({ map: cikisDoku(), emissiveMap: cikisDoku(),
      emissive: 0xffffff, emissiveIntensity: 1.5 }));
  yazi.position.set(.067, 2.46, KZ); yazi.rotation.y = Math.PI / 2; kok.add(yazi);

  // paspas
  const paspas = new T.Mesh(new T.PlaneGeometry(1.5, 1.0),
    new T.MeshStandardMaterial({ color: 0x2b303b, roughness: .99 }));
  paspas.rotation.x = -Math.PI / 2; paspas.position.set(.75, .006, KZ);
  paspas.receiveShadow = true; kok.add(paspas);

  // pencereler — arka duvarda, dışarıdan ışık
  for (let x = 2.2; x < ODA.x - 2; x += 3.6) {
    const cam = kutu(2.4, 1.62, .16, new T.MeshStandardMaterial({
      color: 0xeaf4ff, emissive: 0xdcecff, emissiveIntensity: 2.8, roughness: .07 }));
    cam.position.set(x, 1.85, 0); kok.add(cam);
    // çerçeve dört ince çıtadan — camın önünü kapatmıyor
    [2.70, 1.00].forEach(py => {
      const b = kutu(2.56, .07, .1, M.metal); b.position.set(x, py, .05); kok.add(b);
    });
    [-1, 1].forEach(s => {
      const b = kutu(.07, 1.76, .1, M.metal); b.position.set(x + s * 1.245, 1.85, .05); kok.add(b);
    });
    const dikme = kutu(.045, 1.62, .07, M.metal); dikme.position.set(x, 1.85, .06); kok.add(dikme);
  }

  // tavan aydınlatma panelleri
  for (let x = 2.5; x < ODA.x; x += 4.2) {
    for (let z = 2; z < ODA.z; z += 4) {
      const p = new T.Mesh(new T.PlaneGeometry(1.5, .32), M.tavanLed);
      p.rotation.x = Math.PI / 2; p.position.set(x, ODA.h - .02, z); kok.add(p);
    }
  }

  // patron odası cam bölme
  const camYap = (w, x, z, ry) => {
    const c = new T.Mesh(new T.BoxGeometry(w, 2.4, .035), M.cam);
    c.position.set(x, 1.2, z); c.rotation.y = ry; kok.add(c);
    const ust = kutu(w, .06, .07, M.metal); ust.position.set(x, 2.43, z); ust.rotation.y = ry; kok.add(ust);
    const alt = kutu(w, .06, .07, M.metal); alt.position.set(x, .03, z); alt.rotation.y = ry; kok.add(alt);
  };
  camYap(4.2, 17.2, 5.3, 0);
  camYap(4.3, 15.1, 3.2, Math.PI / 2);

  scene.add(kok);
  return kok;
}

export const MALZEME = M;
