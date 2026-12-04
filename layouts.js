/*
  LAYOUTS – Anordnung der Fotos für "Bilder einfügen" (1 bis 4 Fotos) und Collage (2 bis 8 Fotos).
  Jede Anordnung ist ein Aufteilungsbaum: Zahl = ein Foto, {c:[...]} = nebeneinander, {r:[...]} = untereinander.
  Die Felder richten sich nach den Fotos, nicht umgekehrt: nebeneinander haben alle Teile dieselbe Höhe,
  untereinander dieselbe Breite. Jedes Feld hat dadurch genau das Seitenverhältnis seines Fotos – kein Foto wird
  beschnitten, innerhalb des Fotoblocks bleibt nichts leer (fotoFelder).
  Grundbreite 1200 Punkte; das fertige Bild wird als Ganzes auf die gewählte Größe skaliert (render.js, BILDGROESSEN).
  Diese Datei ist in allen Fassungen gleich.
*/
const BILD_BREITE = 1200;

/* Seitenverhältnis eines noch leeren Platzes (nur im Editor) */
const LEER_SEITE = 4 / 5;

/* "Bilder einfügen": erlaubte Raster je Fotoanzahl ("SxR" = Spalten x Reihen). Die erste ist der Standard.
   Muss zu ANORDNUNGEN in app.py passen. */
const ANORDNUNGEN = {
  eintrag: { 1: ["1x1"], 2: ["2x1", "1x2"], 3: ["3x1", "1x3"], 4: ["2x2"] },
};
const ANORDNUNG_NAME = {
  "1x1": "ein Feld", "2x1": "nebeneinander", "1x2": "untereinander", "3x1": "nebeneinander", "1x3": "untereinander",
  "2x2": "2 + 2", auto: "Automatisch",
};

/* ---------- Collage ----------
   2 bis 8 Fotos. "Automatisch" (Standard) probiert alle Aufteilungen aus COLLAGE_ANORDNUNGEN für die Fotoanzahl und nimmt
   die mit der kleinsten Lücke. Zur Wahl stehen außerdem je Fotoanzahl zwei feste Anordnungen (COLLAGE_WAHL).
   Gewichte im Baum (Zahl > 1, g) gelten nur für das Symbol; die echte Größe jedes Feldes ergibt sich aus den Fotos.
   Reihenfolge der Plätze = Reihenfolge der Felder im Baum. IDs müssen zu ANORDNUNGEN in app.py passen. */
const COLLAGE_MIN = 2, COLLAGE_MAX = 8;
const COLLAGE_ANORDNUNGEN = {
  2: [["2n", "nebeneinander", { c: [1, 1] }], ["2u", "untereinander", { r: [1, 1] }]],
  3: [["3n", "3 nebeneinander", { c: [1, 1, 1] }], ["3u", "3 untereinander", { r: [1, 1, 1] }],
    ["1g2l", "1 groß links + 2", { c: [2, { r: [1, 1] }] }], ["1g2r", "1 groß rechts + 2", { c: [{ r: [1, 1] }, 2] }],
    ["1g2o", "1 groß oben + 2", { r: [2, { c: [1, 1] }] }], ["1g2u", "1 groß unten + 2", { r: [{ c: [1, 1] }, 2] }]],
  4: [["2+2", "2 + 2", { r: [{ c: [1, 1] }, { c: [1, 1] }] }], ["1g3l", "1 groß links + 3", { c: [2, { r: [1, 1, 1] }] }],
    ["1g3o", "1 groß oben + 3", { r: [2, { c: [1, 1, 1] }] }], ["4n", "4 nebeneinander", { c: [1, 1, 1, 1] }],
    ["4u", "4 untereinander", { r: [1, 1, 1, 1] }]],
  5: [["2+3", "2 + 3", { r: [{ c: [1, 1] }, { c: [1, 1, 1] }] }], ["3+2", "3 + 2", { r: [{ c: [1, 1, 1] }, { c: [1, 1] }] }],
    ["1g4l", "1 groß links + 4", { c: [1, { r: [{ c: [1, 1] }, { c: [1, 1] }] }] }],
    ["1g4o", "1 groß oben + 4", { r: [2, { c: [1, 1, 1, 1] }] }]],
  6: [["3+3", "3 + 3", { r: [{ c: [1, 1, 1] }, { c: [1, 1, 1] }] }], ["2+2+2", "2 + 2 + 2", { r: [{ c: [1, 1] }, { c: [1, 1] }, { c: [1, 1] }] }],
    ["1g5L", "1 groß + 5", { r: [{ g: 2, c: [2, { r: [1, 1] }] }, { c: [1, 1, 1] }] }]],
  7: [["3+4", "3 + 4", { r: [{ c: [1, 1, 1] }, { c: [1, 1, 1, 1] }] }], ["4+3", "4 + 3", { r: [{ c: [1, 1, 1, 1] }, { c: [1, 1, 1] }] }],
    ["2+3+2", "2 + 3 + 2", { r: [{ c: [1, 1] }, { c: [1, 1, 1] }, { c: [1, 1] }] }],
    ["1g6L", "1 groß + 6", { r: [{ g: 2, c: [3, { r: [1, 1] }] }, { c: [1, 1, 1, 1] }] }]],
  8: [["4+4", "4 + 4", { r: [{ c: [1, 1, 1, 1] }, { c: [1, 1, 1, 1] }] }],
    ["2+2+2+2", "2 + 2 + 2 + 2", { r: [{ c: [1, 1] }, { c: [1, 1] }, { c: [1, 1] }, { c: [1, 1] }] }],
    ["3+2+3", "3 + 2 + 3", { r: [{ c: [1, 1, 1] }, { c: [1, 1] }, { c: [1, 1, 1] }] }],
    ["1g7L", "1 groß + 7", { r: [{ g: 3, c: [3, { r: [1, 1, 1] }] }, { c: [1, 1, 1, 1] }] }]],
};
/* Zur Wahl neben "Automatisch": je Fotoanzahl zwei feste Anordnungen */
const COLLAGE_WAHL = {
  2: ["2n", "2u"], 3: ["1g2l", "1g2o"], 4: ["2+2", "1g3l"], 5: ["2+3", "1g4o"],
  6: ["3+3", "2+2+2"], 7: ["3+4", "1g6L"], 8: ["4+4", "2+2+2+2"],
};
/* Kürzel der ersten Collage-Fassung (gleiche Raster) -> Anordnung */
const COLLAGE_ALT = { "2x1": "2n", "1x2": "2u", "2x2": "2+2", "4x1": "4n", "1x4": "4u", "3x2": "3+3", "2x3": "2+2+2", "4x2": "4+4", "2x4": "2+2+2+2" };
/* Zielform der Fotofläche (Breite/Höhe, innerhalb des Rahmens; die Leiste kommt unten dazu).
   Der Fotoblock wird darin so groß wie möglich mittig eingepasst, der Rest ist Lückenfüller. */
const COLLAGE_FORMATE = [["4:5", "Hochformat 4:5", 4 / 5], ["1:1", "Quadrat", 1], ["16:9", "Querformat 16:9", 16 / 9]];
for (const liste of Object.values(COLLAGE_ANORDNUNGEN)) for (const [id, name] of liste) ANORDNUNG_NAME[id] = name;

function collageAnzahl(anzahl) { return Math.min(COLLAGE_MAX, Math.max(COLLAGE_MIN, anzahl)); }
/* Zur Wahl stehende Anordnungen: Automatisch + zwei feste */
function collageWahl(anzahl) { return ["auto", ...COLLAGE_WAHL[collageAnzahl(anzahl)]]; }
/* Gespeicherte/gewünschte Anordnung -> gültige Wahl; alles andere (auch alte Anordnungen) = "auto" */
function collageGueltig(anzahl, gewuenscht) {
  const id = COLLAGE_ALT[gewuenscht] || gewuenscht;
  return collageWahl(anzahl).includes(id) ? id : "auto";
}
function collageFormat(format) {
  return COLLAGE_FORMATE.find((f) => f[0] === format) || COLLAGE_FORMATE[0];
}

/* Nur für Symbole: Felder eines Baums nach Gewichten in einem Rechteck */
function baumFelder(knoten, r, steg) {
  if (typeof knoten === "number") return [{ x: r.x, y: r.y, b: r.b, h: r.h }];
  const quer = !!knoten.c;
  const kinder = knoten.c || knoten.r;
  const gewicht = (k) => (typeof k === "number" ? k : (k.g || 1));
  const summe = kinder.reduce((a, k) => a + gewicht(k), 0);
  const laenge = (quer ? r.b : r.h) - steg * (kinder.length - 1);
  const start = quer ? r.x : r.y;
  const felder = [];
  let bisher = 0;
  kinder.forEach((k, i) => {
    const a = Math.round(start + i * steg + laenge * bisher / summe);
    bisher += gewicht(k);
    const e = i === kinder.length - 1 ? start + (quer ? r.b : r.h) : Math.round(start + i * steg + laenge * bisher / summe);
    const teil = quer ? { x: a, y: r.y, b: e - a, h: r.h } : { x: r.x, y: a, b: r.b, h: e - a };
    felder.push(...baumFelder(k, teil, steg));
  });
  return felder;
}

/* Gültige Anordnung für art/anzahl; gewünschte, wenn erlaubt, sonst Standard ("auto" bei Collagen) */
function anordnungFuer(art, anzahl, gewuenscht) {
  if (art === "collage") return collageGueltig(anzahl, gewuenscht);
  const liste = ANORDNUNGEN.eintrag[anzahl];
  if (liste) return liste.includes(gewuenscht) ? gewuenscht : liste[0];
  const s = Math.ceil(Math.sqrt(Math.max(1, anzahl)));
  return s + "x" + Math.ceil(Math.max(1, anzahl) / s);
}

function rasterVon(anordnung) {
  const [s, r] = String(anordnung).split("x").map(Number);
  return { s: s || 1, r: r || 1 };
}

/* "Bilder einfügen": Raster "SxR" als Baum (Reihen untereinander, in jeder Reihe die Fotos nebeneinander) */
function rasterBaum(anordnung) {
  const { s, r } = rasterVon(anordnung);
  const reihe = s === 1 ? 1 : { c: Array(s).fill(1) };
  return r === 1 ? reihe : { r: Array(r).fill(reihe) };
}

/* Seitenverhältnis (Breite/Höhe) eines Bildes (auch gedrehtes Bild, siehe render.js drehBild); ohne Bild 0 */
function bildSeite(img) {
  const w = img && (img.naturalWidth || img.width), h = img && (img.naturalHeight || img.height);
  return w && h ? w / h : 0;
}

/* ---------- Felder aus den Seitenverhältnissen ----------
   Für jeden Teilbaum gilt: Breite = a * Höhe + b (a, b aus den Fotos und den Fugen).
   Ein Foto: a = sein Seitenverhältnis, b = 0.
   Nebeneinander (gleiche Höhe): a = Summe a, b = Summe b + Fugen.
   Untereinander (gleiche Breite): Höhe = Breite * Summe(1/a) - Summe(b/a) + Fugen, umgestellt nach Breite.
   Damit lässt sich jeder Block exakt (ohne Rundung) ausrechnen. */
function baumMass(knoten, seiten, steg, zaehler) {
  if (typeof knoten === "number") return { a: seiten[zaehler.i++] || LEER_SEITE, b: 0 };
  const quer = !!knoten.c;
  const kinder = (knoten.c || knoten.r).map((k) => baumMass(k, seiten, steg, zaehler));
  const fugen = steg * (kinder.length - 1);
  if (quer) {
    return { quer, kinder, a: kinder.reduce((s, k) => s + k.a, 0), b: kinder.reduce((s, k) => s + k.b, 0) + fugen };
  }
  const A = kinder.reduce((s, k) => s + 1 / k.a, 0);
  const B = kinder.reduce((s, k) => s + k.b / k.a, 0) - fugen;
  return { quer, kinder, a: 1 / A, b: B / A };
}

/* Block mit Breite b ab (x, y) in Felder zerlegen (Reihenfolge = Fotos) */
function baumSetzen(m, x, y, b, felder, steg) {
  const h = (b - m.b) / m.a;
  if (!m.kinder) { felder.push({ x, y, b, h }); return; }
  if (m.quer) {
    for (const k of m.kinder) { const kb = k.a * h + k.b; baumSetzen(k, x, y, kb, felder, steg); x += kb + steg; }
  } else {
    for (const k of m.kinder) { baumSetzen(k, x, y, b, felder, steg); y += (b - k.b) / k.a + steg; }
  }
}

/* Felder für die Fotos (bilder; fehlendes Bild = leerer Platz mit LEER_SEITE) in einer Fläche.
   flaeche {x, y, b, h}: h gesetzt = Zielform, der Block wird so groß wie möglich mittig eingepasst;
   h fehlt = Block füllt die Breite, seine Höhe ergibt sich aus den Fotos.
   Rückgabe { felder:[{x,y,b,h}], block:{x,y,b,h}, leer: Anteil der Fläche ohne Foto } in Punkten (nicht gerundet). */
function fotoFelder(baum, bilder, steg, flaeche) {
  const m = baumMass(baum, (bilder || []).map(bildSeite), steg, { i: 0 });
  let b = flaeche.b;
  if (flaeche.h) b = Math.min(b, m.a * flaeche.h + m.b);
  const h = (b - m.b) / m.a;
  const block = { x: flaeche.x + (flaeche.b - b) / 2, y: flaeche.y + (flaeche.h ? (flaeche.h - h) / 2 : 0), b, h };
  const felder = [];
  baumSetzen(m, block.x, block.y, b, felder, steg);
  const fotos = felder.reduce((s, f) => s + f.b * f.h, 0);
  return { felder, block, leer: 1 - fotos / (flaeche.b * (flaeche.h || h)) };
}

/* Collage: Felder für die gewählte Anordnung; "auto" = Aufteilung mit der kleinsten Lücke (bei Gleichstand die erste).
   Rückgabe wie fotoFelder, dazu id (benutzte Aufteilung). */
function collageFelder(anzahl, gewuenscht, bilder, steg, flaeche) {
  const n = collageAnzahl(anzahl);
  const wahl = collageGueltig(n, gewuenscht);
  const kandidaten = wahl === "auto" ? COLLAGE_ANORDNUNGEN[n] : COLLAGE_ANORDNUNGEN[n].filter((a) => a[0] === wahl);
  let best = null;
  for (const a of kandidaten) {
    const f = fotoFelder(a[2], bilder, steg, flaeche);
    if (!best || f.leer < best.leer - 1e-9) best = { ...f, id: a[0] };
  }
  return best;
}
