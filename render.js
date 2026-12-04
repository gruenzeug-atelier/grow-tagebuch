/* Zeichnet einen Eintrag oder eine Collage als fertiges Bild: Rahmen, Fotos, Leiste und Logo.
   Ansicht, Editor-Vorschau, Übersichtsbild und gespeichertes Bild nutzen genau diese Zeichnung (Vorschau = Ergebnis).
   Fotos werden immer vollständig gezeigt, nie beschnitten: die Felder richten sich nach den Fotos (layouts.js, fotoFelder).
   Grundbreite 1200 Punkte; das gespeicherte Bild wird als Ganzes auf die gewählte Größe skaliert (BILDGROESSEN).
   Aussehen (Rahmenstil, Farbe, Breite, Lückenfüller, Logo-Ecke, Format, Leistenposition, Logo-Auswahl) kommt aus dem Objekt GESTALTUNG
   (Seite "Gestaltung"); diese Datei weiß nichts vom Server oder von Home Assistant.
   Ab 2.0 zusätzlich: Format (original / quer 16:9 / hoch 9:16), Leiste unten / oben / links / rechts, Logo 1 / Logo 2 / aus.
   Ein Eintrag kann beim Speichern einzeln abweichen: eintrag.ausgabe = { format, leiste, logo_nr }.
   Braucht aus layouts.js (BILD_BREITE, fotoFelder, collageFelder ...) und die Übersetzungsfunktion t(), sonst nichts.
   Diese Datei ist in allen Fassungen gleich; Unterschiede setzt app.js (BEREICHE, VORSATZ, STANDARD_SORTE, Logo). */
const SCHRIFT = '"Inter", "Segoe UI", "Helvetica Neue", Arial, sans-serif';
const ORANGE = "#FF8A1A";

/* Bereiche: [{schluessel, name}] (app.js setzt sie) */
let BEREICHE = [];
/* Text klein vor Datum und Uhrzeit in der Leiste; leer = kein Vorsatz */
let VORSATZ = "";
/* Sorte, wenn im Eintrag keine steht (leer = keine Angabe) */
let STANDARD_SORTE = "";
/* Aussehen der Bilder (app.js lädt es vom Server) */
let GESTALTUNG = { rahmen: "schwarzgold", farbe: "#030303", breite: "schmal", fueller: "rahmen", logo: "ur", bildgroesse: "mittel",
  format: "original", leiste: "unten", logo_nr: "1" };

/* Format des fertigen Bildes: [Schlüssel, Name, Beschreibung, Breite/Höhe]. Original = wie bisher (Höhe ergibt sich aus den Fotos). */
const FORMATE = [
  ["original", "Original", "Das Bild so hoch, wie es die Fotos ergeben.", 0],
  ["quer", "16:9 quer", "Breites Bild für Bildschirm und Fernseher.", 16 / 9],
  ["hoch", "9:16 hoch", "Hohes Bild für das Handy und Messenger.", 9 / 16],
];
/* Position der Leiste (Datum, Sorte, Werte) */
const LEISTEN_ORTE = [["unten", "Unten", ""], ["oben", "Oben", ""], ["links", "Links", ""], ["rechts", "Rechts", ""]];
/* Logo-Auswahl */
const LOGO_WAHL = [["1", "Logo 1", ""], ["2", "Logo 2", ""], ["aus", "Aus", ""]];
const SPALTEN_ANTEILE = [0.26, 0.3, 0.34, 0.38, 0.42];   // Breite der senkrechten Leiste (Anteil der Bildbreite)
const MIN_FOTOFLAECHE = 150;                              // Mindesthöhe der Fotofläche bei festem Format, sonst wird das Bild höher

/* Format, Leistenposition und Logo-Auswahl eines Eintrags: Überschreibung beim Speichern (eintrag.ausgabe) vor GESTALTUNG; ungültig = Standard */
function ausgabeFuer(eintrag) {
  const G = (typeof GESTALTUNG !== "undefined" && GESTALTUNG) || {}, u = (eintrag && eintrag.ausgabe) || {};
  const wahl = (schluessel, erlaubt, standard) => (erlaubt.includes(u[schluessel]) ? u[schluessel] : erlaubt.includes(G[schluessel]) ? G[schluessel] : standard);
  return {
    format: wahl("format", FORMATE.map((f) => f[0]), "original"),
    leiste: wahl("leiste", LEISTEN_ORTE.map((f) => f[0]), "unten"),
    logo: wahl("logo_nr", LOGO_WAHL.map((f) => f[0]), "1"),
  };
}

/* Größe des fertigen Bildes: [Schlüssel, Name, lange Seite in Pixel, Beschreibung]. Muss zu app.py passen. */
const BILDGROESSEN = [
  ["klein", "Klein", 1280, "Für Forum, Messenger und Handy. Kleine Datei."],
  ["mittel", "Mittel", 1920, "Full HD. Für Bildschirm und die meisten Webseiten."],
  ["gross", "Groß", 3840, "4K. Zum Ausdrucken oder starken Vergrößern. Große Datei."],
];
const JPG_QUALITAET = 0.9;
function bildGroesse(schluessel) { return BILDGROESSEN.find((g) => g[0] === schluessel) || BILDGROESSEN[1]; }

/* ---------- Farben ---------- */
/* Feste Rahmenfarben (ohne Grün) und ihre feine Akzentlinie */
const RAHMEN_FARBEN = [
  ["#0a1c6b", "Dunkelblau", "#5c78ff"], ["#000000", "Schwarz", "#5a5b61"], ["#2b2c30", "Anthrazit", "#6c6e77"],
  ["#d9dadf", "Hellgrau", "#9a9ca6"], ["#f2ebdd", "Creme", "#c4b796"], ["#ffffff", "Weiß", "#bfc1c9"],
];
function farbeRgb(hex) { const h = String(hex || "#000000").replace("#", ""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) || 0); }
function rgbFarbe(rgb) { return "#" + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join(""); }
/* a und b mischen; anteil = Anteil von b */
function mischen(a, b, anteil) { const x = farbeRgb(a), y = farbeRgb(b); return rgbFarbe(x.map((v, i) => v + (y[i] - v) * anteil)); }
function helligkeit(hex) {
  const [r, g, b] = farbeRgb(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function istDunkel(hex) { return helligkeit(hex) < 0.3; }
function akzentFarbe(hex) {
  const f = RAHMEN_FARBEN.find((x) => x[0] === String(hex).toLowerCase());
  if (f) return f[2];
  return istDunkel(hex) ? mischen(hex, "#ffffff", 0.45) : mischen(hex, "#000000", 0.35);
}

/* ---------- Rahmenstile ----------
   breite: Rahmenbreite als Anteil der Bildbreite (schmal/mittel/breit).
   leiste: Abstand Fotokante -> Oberkante der Textzeilen als Anteil der Rahmenbreite (0 = Leiste beginnt an der Fotokante,
           die Maße in S zählen dann ab dort), unten: Mindesthöhe unterer Rand als Vielfaches der Rahmenbreite.
   S: Schrift der Leiste (Größen in Punkten). */
/* Schwarz-Gold (seit 30.11.2026, Standard): alle Maße der Vorlage gelten für 1900 Pixel Bildbreite (Z = Umrechnung auf 1200 Punkte).
   Carbon-Rand, um jedes Foto innen Goldlinie 2, Schwarz 3, außen Goldlinie 4 (Pixel, im Bild scharf auf ganze Pixel gesetzt),
   Lücken zwischen Fotos 6 in reinem Schwarz, Leiste 116 hoch mit Text mittig, Logo rund 84 rechts in der Leiste. */
const Z = BILD_BREITE / 1900;
const SG = { zelle: 6, innen: 2, schwarz: 3, aussen: 4, luecke: 6, logo: 84, logoRing: 3 };
SG.ring = SG.innen + SG.schwarz + SG.aussen;
const GOLD_STOPS = [[0, "#966f2d"], [0.28, "#fade8c"], [0.56, "#b98d3b"], [0.82, "#f3d484"], [1, "#a47a31"]];
const KOPF_GOLD = "#e8c670", KOPF_REST = "#dcdcdc";
const RAHMEN_STILE = {
  schwarzgold: {
    name: "Schwarz-Gold", beschreibung: "Schwarzer Carbon-Rand, Doppellinie in Gold um jedes Foto, flache Leiste mit rundem Logo.",
    farbe: "#030303", eng: true, schwarzgold: true,
    breite: { schmal: 34 * Z, mittel: 44 * Z, breit: 56 * Z }, leiste: 0, unten: 0, einzug: 40 * Z,
    fuge: 2 * SG.ring * Z + SG.luecke * Z, steg: 2 * SG.ring * Z + SG.luecke * Z,
    S: { maxGr: 19, inlineMin: 15, minGr: 13, klein: 0.65, ersteZeile: 20, vorsatzZeile: 14, vorsatzAbstand: 17,
      zeilenAbstand: 24, zusatzAbstand: 24, zusatzSchrift: 15, zusatzZeile: 21, unten: 0, minHoehe: 116 * Z, sperren: 0,
      zentriert: true, ring: SG.ring * Z, randMin: 10 * Z, kopf: true,
      trennText: "   ·   ", gewicht: { titel: 600, sorte: 600, datum: 400, phase: 400, name: 600, wert: 400, zusatz: 400 } },
  },
  blaugold: {
    name: "Blau mit Goldlinie", beschreibung: "Schmaler, rundum gleich breiter Rand, feine Goldlinie um die Fotos, flache Leiste direkt darunter.",
    farbe: "#0a1c6b", gold: "#c9a961", eng: true,
    breite: { schmal: 0.018, mittel: 0.024, breit: 0.032 }, leiste: 0, unten: 0, einzug: 0, fuge: 6, steg: 6, linie: 1.4,
    S: { maxGr: 22, inlineMin: 19, minGr: 15, klein: 0.65, ersteZeile: 27, vorsatzZeile: 18, vorsatzAbstand: 18,
      zeilenAbstand: 26, zusatzAbstand: 26, zusatzSchrift: 21, zusatzZeile: 27, unten: 10, minHoehe: 34, sperren: 0,
      trennText: "   ·   ", gewicht: { titel: 700, sorte: 600, datum: 400, phase: 400, name: 600, wert: 400, zusatz: 400 } },
  },
  schlicht: {
    name: "Schlicht", beschreibung: "Schmaler Rand in der Rahmenfarbe, feine Linie, Leiste unten.", farbe: "#0a1c6b",
    breite: { schmal: 0.006, mittel: 0.01, breit: 0.016 }, leiste: 0, unten: 1, einzug: 14, fuge: 5, steg: 4,
    S: { maxGr: 22, inlineMin: 19, minGr: 18, klein: 0.65, ersteZeile: 34, vorsatzZeile: 28, vorsatzAbstand: 26,
      zeilenAbstand: 31, zusatzAbstand: 31, zusatzSchrift: 21, zusatzZeile: 27, unten: 18, minHoehe: 52, sperren: 0,
      trennText: "   ·   ", gewicht: { titel: 700, sorte: 600, datum: 400, phase: 400, name: 600, wert: 400, zusatz: 400 } },
  },
  passepartout: {
    name: "Passepartout", beschreibung: "Breiter heller Rand wie ein Galeriebild, außen eine dünne dunkle Linie, Text klein darunter.",
    farbe: "#f2ebdd",
    breite: { schmal: 0.04, mittel: 0.065, breit: 0.09 }, leiste: 0.42, unten: 1.3, einzug: 0, fuge: 0, steg: 0,
    S: { maxGr: 18, inlineMin: 16, minGr: 15, klein: 0.7, ersteZeile: 18, vorsatzZeile: 13, vorsatzAbstand: 19,
      zeilenAbstand: 24, zusatzAbstand: 24, zusatzSchrift: 16, zusatzZeile: 21, unten: 6, minHoehe: 24, sperren: 0.3,
      trennText: "   ·   ", gewicht: { titel: 600, sorte: 500, datum: 400, phase: 400, name: 600, wert: 400, zusatz: 400 } },
  },
  galerie: {
    name: "Galerie dunkel", beschreibung: "Anthrazit, feine goldene Linie um die Fotos, Text klein und elegant.", farbe: "#2b2c30",
    breite: { schmal: 0.025, mittel: 0.04, breit: 0.06 }, leiste: 0.5, unten: 1.25, einzug: 0, fuge: 0, steg: 0,
    gold: "#c9a75a",
    S: { maxGr: 18, inlineMin: 16, minGr: 15, klein: 0.72, ersteZeile: 18, vorsatzZeile: 13, vorsatzAbstand: 19,
      zeilenAbstand: 24, zusatzAbstand: 24, zusatzSchrift: 16, zusatzZeile: 21, unten: 6, minHoehe: 24, sperren: 1.2,
      trennText: "   ·   ", gewicht: { titel: 500, sorte: 400, datum: 300, phase: 300, name: 500, wert: 300, zusatz: 300 } },
  },
};
const BREITEN = [["schmal", "Schmal"], ["mittel", "Mittel"], ["breit", "Breit"]];
const LOGO_ECKEN = [["ol", "Oben links"], ["or", "Oben rechts"], ["ul", "Unten links"], ["ur", "Unten rechts"]];
const FUELLER = [["rahmen", "Rahmenfarbe"], ["schwarz", "Schwarz"]];

/* Aktueller Rahmen aus GESTALTUNG: Stil, Farben und Maße (Grundbreite 1200) */
function rahmenJetzt() {
  const G = GESTALTUNG || {};
  const stil = RAHMEN_STILE[G.rahmen] || RAHMEN_STILE.schwarzgold;
  const farbe = stil.schwarzgold ? stil.farbe : /^#[0-9a-f]{6}$/i.test(G.farbe || "") ? G.farbe.toLowerCase() : stil.farbe;
  // Breite als Anteil der Bildbreite; Schwarz-Gold: breite = Punkte (bezogen auf 1200), nicht gerundet
  const F = stil.schwarzgold ? stil.breite[G.breite] || stil.breite.schmal : Math.round(BILD_BREITE * (stil.breite[G.breite] || stil.breite.mittel));
  const dunkel = istDunkel(farbe);
  const haupt = dunkel ? "#ffffff" : "#1c1d22";
  const S = { ...stil.S };
  // Schriftfarben passend zur Rahmenfarbe (helle Schrift auf dunklem Rahmen, dunkle auf hellem)
  const neben = mischen(haupt, farbe, 0.28), trenner = mischen(haupt, farbe, 0.55);
  const gold = stil.gold && dunkel ? stil.gold : null;
  S.farben = {
    titel: gold ? mischen(gold, "#ffffff", 0.25) : haupt, sorte: gold ? gold : haupt, datum: neben, phase: neben,
    name: dunkel ? ORANGE : "#b85400", wert: mischen(haupt, farbe, 0.08), trenner, vorsatz: neben, zusatz: neben,
  };
  if (stil.schwarzgold) {
    S.farben = { titel: KOPF_GOLD, sorte: KOPF_GOLD, name: KOPF_GOLD, datum: KOPF_REST, phase: KOPF_REST, wert: KOPF_REST,
      trenner: "#8f8f8f", vorsatz: KOPF_REST, zusatz: KOPF_REST };
  }
  return {
    schluessel: G.rahmen in RAHMEN_STILE ? G.rahmen : "schwarzgold", stil, farbe, F, S, dunkel,
    akzent: akzentFarbe(farbe), fueller: stil.schwarzgold || G.fueller === "schwarz" ? "#000000" : farbe,
    logoEcke: ["ol", "or", "ul", "ur"].includes(G.logo) ? G.logo : "ur",
  };
}

/* ---------- Texte ---------- */
/* Anzeigename des Bereichs; bei "individuell" der eigene Name (leer -> "Individuell") */
function bereichName(e) {
  if (e.bereich === "individuell") return String(e.bereich_name || "").replace(/\s+/g, " ").trim() || t("Individuell");
  const b = BEREICHE.find((x) => x.schluessel === e.bereich);
  return b ? b.name : t("Bereich");
}

/* Teil des Dateinamens: bereinigt (a-z, 0-9, Bindestrich, max. 40). Muss zur Prüfung BILD_NAME in app.py passen. */
function dateiTeil(text) {
  let s = String(text || "").toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
  s = s.normalize("NFKD").replace(/[̀-ͯ]/g, "");
  return s.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "");
}
function bereichDateiteil(e) {
  if (e.bereich !== "individuell") return dateiTeil(bereichName(e)) || "bereich";
  return dateiTeil(e.bereich_name) || "individuell";
}
/* Collage: Dateiteil aus dem Titel, ohne Titel der Bereich (Name: grow_…_collage_<teil>.jpg) */
function collageDateiteil(e) {
  return dateiTeil(e.titel) || bereichDateiteil(e);
}
/* Name des fertigen Bildes: grow_JJJJ-MM-TT_HHMM_<bereich>.jpg bzw. grow_JJJJ-MM-TT_HHMM_collage_<teil>.jpg */
function bildDateiname(e) {
  const anfang = "grow_" + e.zeit.slice(0, 10) + "_" + e.zeit.slice(11, 16).replace(":", "") + "_";
  return anfang + (e.art === "collage" ? "collage_" + collageDateiteil(e) : bereichDateiteil(e)) + ".jpg";
}
/* Nur diese Messwerte werden gezeigt (Bild und Editor). Alle anderen bleiben gespeichert, aber unsichtbar. */
const SICHTBARE_WERTE = ["Temperatur", "Luftfeuchte"];

/* ---------- Logo ---------- */
/* Logo in einer Ecke des Fotoblocks (GESTALTUNG.logo). anteil = Logobreite, abstand = Abstand zum Fotorand,
   schatten = Weichheit des Schattens (alle bezogen auf 1200 Punkte Bildbreite); 6 % = 72 Punkte breit. */
const LOGO = { anteil: 0.06, abstand: 0.01, schatten: 5 };
/* Zwei Logo-Plätze (seit 2.0). Welcher gezeichnet wird, steht in GESTALTUNG.logo_nr ("1", "2", "aus"). */
const LOGOS = { 1: new Image(), 2: new Image() };
const LOGO_FERTIG = { 1: Promise.resolve(false), 2: Promise.resolve(false) };
let logoGeladen = Promise.resolve(false);
/* Logo laden; src = Adresse der Datei oder Daten-URL, leer = kein Logo; nr = Platz 1 oder 2 (Standard 1) */
function logoLaden(src, nr) {
  const platz = nr === 2 ? 2 : 1;
  const bild = new Image();
  LOGOS[platz] = bild;
  if (!src) LOGO_FERTIG[platz] = Promise.resolve(false);
  else {
    LOGO_FERTIG[platz] = new Promise((ok) => {
      bild.onload = () => ok(true);
      bild.onerror = () => ok(false);   // ohne Logo weiterzeichnen
    });
    bild.src = src;
  }
  logoGeladen = Promise.all([LOGO_FERTIG[1], LOGO_FERTIG[2]]).then((a) => a[0] || a[1]);
  return logoGeladen;
}
function logoDa(nr) { const b = LOGOS[nr]; return !!(b && b.complete && b.naturalWidth > 0); }
/* Das gewählte Logo (Bild) oder null: "aus" und leere Plätze = null */
function logoAktiv(nr) {
  const w = nr || ausgabeFuer(null).logo;
  return w !== "aus" && logoDa(w) ? LOGOS[w] : null;
}
/* Für das Wasserzeichen: das gewählte Logo, bei "aus" das erste vorhandene */
function logoFuerWasserzeichen() { return logoAktiv() || (logoDa(1) ? LOGOS[1] : logoDa(2) ? LOGOS[2] : null); }
/* Lage des Logos in der Ecke des Fotoblocks (für Zeichnen und Tests); bild = das Logo */
function logoRechteck(flaeche, ecke, bild) {
  if (!bild) return null;
  const b = Math.round(BILD_BREITE * LOGO.anteil);
  const h = Math.round(b * bild.naturalHeight / bild.naturalWidth);
  const a = Math.round(BILD_BREITE * LOGO.abstand);
  const x = ecke[1] === "l" ? flaeche.x + a : flaeche.x + flaeche.b - a - b;
  const y = ecke[0] === "o" ? flaeche.y + a : flaeche.y + flaeche.h - a - h;
  return { x, y, b, h };
}
/* Logo zeichnen: lage {x,y,b,h} aus der Geometrie (g.logoLage), bild = g.logoBild */
function logoZeichnen(ctx, lage, bild) {
  if (!lage || !bild) return;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = LOGO.schatten;
  ctx.drawImage(bild, lage.x, lage.y, lage.b, lage.h);
  ctx.restore();
}

/* ---------- Wasserzeichen (seit 1.9) ----------
   GESTALTUNG.wz = "an"/"aus", wz_art = "logo"/"text", wz_pos = "ecke"/"mitte"/"schraeg", wz_staerke = "zart"/"mittel"/"deutlich",
   wz_text = Text. Gezeichnet auf die Fläche flaeche {x,y,b,h} (Fotofläche bzw. ganzes Bild). Ohne Logo wird der Text genommen. */
const WZ_STAERKE = { zart: 0.16, mittel: 0.3, deutlich: 0.52 };
function wasserzeichenZeichnen(ctx, flaeche, logoEcke) {
  const G = (typeof GESTALTUNG !== "undefined" && GESTALTUNG) || {};
  if (G.wz !== "an") return;
  const text = String(G.wz_text || "").trim();
  const logoBild = logoFuerWasserzeichen();
  const logo = G.wz_art !== "text" && !!logoBild;
  if (!logo && !text) return;
  const alpha = WZ_STAERKE[G.wz_staerke] || WZ_STAERKE.mittel;
  const pos = ["ecke", "mitte", "schraeg"].includes(G.wz_pos) ? G.wz_pos : "ecke";
  const diag = Math.hypot(flaeche.b, flaeche.h);
  const cx = flaeche.x + flaeche.b / 2, cy = flaeche.y + flaeche.h / 2;
  // Größe der Marke (Breite b, Höhe h) vor dem Drehen
  let b, h, winkel = 0, mx = cx, my = cy;
  if (pos === "schraeg") winkel = -Math.min(Math.atan2(flaeche.h, flaeche.b), Math.PI / 5);
  // Breite der schrägen Marke: so groß, dass sie samt Höhe (Verhältnis k) ganz in die Fläche passt
  const passt = (k) => {
    const c = Math.cos(winkel), sn = Math.abs(Math.sin(winkel));
    return Math.min(0.9 * flaeche.b / (c + k * sn), 0.9 * flaeche.h / (sn + k * c));
  };
  if (logo) {
    const verh = logoBild.naturalHeight / logoBild.naturalWidth;
    b = pos === "ecke" ? flaeche.b * 0.12 : pos === "mitte" ? Math.min(flaeche.b * 0.4, flaeche.h * 0.6 / verh) : Math.min(diag * 0.3, passt(verh));
    h = b * verh;
  } else {
    ctx.save();
    ctx.font = "700 100px " + SCHRIFT;
    const breite100 = ctx.measureText(text).width || 1;
    ctx.restore();
    // Textbreite b; Schriftgröße h so, dass der Text genau b breit wird (bei 100 px Schrift ist er breite100 breit)
    b = pos === "ecke" ? Math.min(flaeche.b * 0.4, breite100 * flaeche.b * 0.035 / 100) : pos === "mitte" ? flaeche.b * 0.6 : Math.min(diag * 0.75, passt(100 / breite100));
    h = b * 100 / breite100;
  }
  if (pos === "ecke") {
    const ecke = String(logoEcke || "ur");
    const a = Math.round(BILD_BREITE * LOGO.abstand);
    // Gegenüberliegende Ecke wie das Logo, damit sich beide nicht überdecken
    const links = ecke[1] === "r";
    const oben = ecke[0] === "u";
    mx = links ? flaeche.x + a + b / 2 : flaeche.x + flaeche.b - a - b / 2;
    my = oben ? flaeche.y + a + h / 2 : flaeche.y + flaeche.h - a - h / 2;
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(flaeche.x, flaeche.y, flaeche.b, flaeche.h);
  ctx.clip();
  ctx.translate(mx, my);
  ctx.rotate(winkel);
  ctx.globalAlpha = alpha;
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = Math.max(2, h * 0.08);
  if (logo) {
    ctx.drawImage(logoBild, -b / 2, -h / 2, b, h);
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "700 " + h + "px " + SCHRIFT;
    ctx.fillText(text, 0, 0);
  }
  ctx.restore();
}

/* ---------- Datum und Werte ---------- */
function phaseFuer(datum, phasen) {
  let treffer = null;
  for (const p of phasen || []) if (p.start <= datum) treffer = p;
  if (!treffer) return "";
  const [j1, m1, t1] = treffer.start.split("-").map(Number);
  const [j2, m2, t2] = datum.split("-").map(Number);
  const tage = Math.round((Date.UTC(j2, m2 - 1, t2) - Date.UTC(j1, m1 - 1, t1)) / 86400000) + 1;
  return treffer.name + " · " + t("Tag") + " " + tage;
}

function datumText(zeit, mitUhr) {
  const [d, u] = zeit.split("T");
  const [j, m, tg] = d.split("-").map(Number);
  const wt = t(["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][new Date(Date.UTC(j, m - 1, tg)).getUTCDay()]);
  let s = wt + ", " + String(tg).padStart(2, "0") + "." + String(m).padStart(2, "0") + "." + j;
  if (mitUhr && u) s += " · " + u.slice(0, 5) + (SPRACHE === "en" ? "" : " Uhr");
  return s;
}

/* Uhrzeit des Eintrags mit Sekunden (HH:MM:SS). Ältere Einträge haben nur HH:MM: dann die Sekunden aus "erstellt". */
function uhrzeitText(e) {
  const z = String(e.zeit || "");
  if (/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d/.test(z)) return z.slice(11, 19);
  const m = /T\d\d:\d\d:(\d\d)/.exec(String(e.erstellt || ""));
  return z.slice(11, 16) + ":" + (m ? m[1] : "00");
}

/* Ohne eintrag: alle grundsätzlich sichtbaren Werte (Editor-Liste).
   Mit eintrag: zusätzlich ohne die per Häkchen ausgeblendeten (zeige_temp / zeige_feuchte === false). */
function sichtbareWerte(werte, eintrag) {
  const aus = [];
  if (eintrag && eintrag.zeige_temp === false) aus.push("Temperatur");
  if (eintrag && eintrag.zeige_feuchte === false) aus.push("Luftfeuchte");
  return (werte || []).filter((w) => SICHTBARE_WERTE.includes(w.label) && !aus.includes(w.label));
}

/* ---------- Fotos ---------- */
/* Gedrehtes Foto: Hülle mit getauschter Breite/Höhe, das Original bleibt unverändert. drehung 0/90/180/270 (im Uhrzeigersinn). */
function drehBild(img, drehung) {
  const d = ((Math.round((+drehung || 0) / 90) * 90) % 360 + 360) % 360;
  if (!img || !d) return img || null;
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  return { quelle: img, drehung: d, width: d % 180 ? ih : iw, height: d % 180 ? iw : ih };
}

/* Ganzes Foto in sein Feld zeichnen. Das Feld hat bereits das Seitenverhältnis des (gedrehten) Fotos: kein Beschnitt.
   Ohne Foto (leerer Platz, nur im Editor) eine Fläche in der Farbe "leer". */
function fotoZeichnen(ctx, img, feld, leer) {
  if (!img) {
    ctx.fillStyle = leer || "#13287f";
    ctx.fillRect(feld.x, feld.y, feld.b, feld.h);
    return;
  }
  if (img.quelle) {
    const q = img.quelle, iw = q.naturalWidth || q.width, ih = q.naturalHeight || q.height;
    const quer = img.drehung % 180 !== 0;
    ctx.save();
    ctx.translate(feld.x + feld.b / 2, feld.y + feld.h / 2);
    ctx.rotate(img.drehung * Math.PI / 180);
    const b = quer ? feld.h : feld.b, h = quer ? feld.b : feld.h;
    ctx.drawImage(q, 0, 0, iw, ih, -b / 2, -h / 2, b, h);
    ctx.restore();
    return;
  }
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  ctx.drawImage(img, 0, 0, iw, ih, feld.x, feld.y, feld.b, feld.h);
}

/* Nur Editor-Vorschau: Platznummer, gestrichelter Rand bei leerem Platz, orange Markierung beim Ziehen.
   Erscheint nie in Ansicht, Übersicht oder gespeichertem Bild. */
function markierungZeichnen(ctx, feld, nr, leer, markiert) {
  if (leer) {
    ctx.save();
    ctx.strokeStyle = "rgba(92,120,255,0.6)";
    ctx.setLineDash([12, 10]);
    ctx.lineWidth = 3;
    ctx.strokeRect(feld.x + 6, feld.y + 6, feld.b - 12, feld.h - 12);
    ctx.restore();
  }
  if (markiert) {
    ctx.save();
    ctx.strokeStyle = ORANGE;
    ctx.lineWidth = 8;
    ctx.strokeRect(feld.x + 4, feld.y + 4, feld.b - 8, feld.h - 8);
    ctx.restore();
  }
  if (nr) {
    const d = Math.max(40, Math.min(80, Math.round(Math.min(feld.b, feld.h) * 0.25)));
    const cx = feld.x + 10 + d / 2, cy = feld.y + 10 + d / 2;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, d / 2, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.72)";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = ORANGE;
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.font = "700 " + Math.round(d * 0.6) + "px " + SCHRIFT;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(nr), cx, cy + 1);
    ctx.restore();
  }
}

/* ---------- Leiste: Aufbau (Messen) und Zeichnen ---------- */
const MESS_CTX = document.createElement("canvas").getContext("2d");
function sperrenSetzen(ctx, S) { if ("letterSpacing" in ctx) ctx.letterSpacing = (S.sperren || 0) + "px"; }

function zusatzText(eintrag) {
  const teile = [];
  const gr = String(eintrag.groesse || "").trim();
  if (gr) teile.push(t("Größe") + " " + gr + " cm");
  const text = String(eintrag.text || "").replace(/\s+/g, " ").trim();
  if (text) teile.push(text);
  return teile.join(" · ");
}

/* Textzeile(n) der Leiste: an Wortgrenzen auf die Leistenbreite umbrochen, nichts wird abgeschnitten. */
function zusatzZeilen(eintrag, breite, S) {
  const text = zusatzText(eintrag);
  if (!text) return [];
  const ctx = MESS_CTX;
  sperrenSetzen(ctx, S);
  ctx.font = S.gewicht.zusatz + " " + S.zusatzSchrift + "px " + SCHRIFT;
  const zeilen = [];
  let zeile = "";
  for (let wort of text.split(" ")) {
    while (ctx.measureText(wort).width > breite) {
      if (zeile) { zeilen.push(zeile); zeile = ""; }
      let n = wort.length - 1;
      while (n > 1 && ctx.measureText(wort.slice(0, n)).width > breite) n--;
      zeilen.push(wort.slice(0, n));
      wort = wort.slice(n);
    }
    const probe = zeile ? zeile + " " + wort : wort;
    if (zeile && ctx.measureText(probe).width > breite) { zeilen.push(zeile); zeile = wort; }
    else zeile = probe;
  }
  if (zeile) zeilen.push(zeile);
  return zeilen;
}

function kleinGr(S, gr) { return Math.round(gr * S.klein); }
function segFont(S, s, gr) { return s.gewicht + " " + (s.klein ? kleinGr(S, gr) : gr) + "px " + SCHRIFT; }
/* Buchstabenabstand eines Teilstücks (Sorte/Titel/Name bei Schwarz-Gold: 0,25 em), sonst Stilwert */
function segSperren(ctx, S, s, gr) {
  if ("letterSpacing" in ctx) ctx.letterSpacing = (s.sperrenEm ? s.sperrenEm * gr : S.sperren || 0) + "px";
}
function segBreite(ctx, S, seg, gr) {
  let b = 0;
  for (const s of seg) { ctx.font = segFont(S, s, gr); segSperren(ctx, S, s, gr); b += ctx.measureText(s.t).width; }
  sperrenSetzen(ctx, S);
  return b;
}
function trennBreite(ctx, S, gr) { ctx.font = "400 " + gr + "px " + SCHRIFT; return ctx.measureText(S.trennText).width; }
function gruppenBreite(ctx, S, gruppen, gr) {
  if (!gruppen.length) return 0;
  return gruppen.reduce((a, g) => a + segBreite(ctx, S, g, gr), 0) + trennBreite(ctx, S, gr) * (gruppen.length - 1);
}

/* Bestimmt Schriftgröße, Lage des Vorsatzes und die Zeilen der Leiste.
   Links: Bereich = Sorte · Vorsatz Datum Uhrzeit · Phase, Individuell = Vorsatz Datum Uhrzeit · eigener Name.
   Rechts: Temperatur · Feuchte. Darunter die Textzeilen (umbrochen). */
function leisteAufbau(eintrag, phasen, S, textB) {
  const ctx = MESS_CTX;
  sperrenSetzen(ctx, S);
  // Schwarz-Gold (S.kopf): Sorte, Titel und Name in Großbuchstaben, gesperrt
  const seg = (txt, art, extra) => (S.kopf && ["sorte", "titel", "name"].includes(art)
    ? { t: txt.toLocaleUpperCase("de"), farbe: S.farben[art], gewicht: S.gewicht[art], sperrenEm: 0.25, ...extra }
    : { t: txt, farbe: S.farben[art], gewicht: S.gewicht[art], ...extra });
  const datum = seg(datumText(eintrag.zeit, false) + " " + uhrzeitText(eintrag), "datum", { istDatum: true });
  const vorsatz = VORSATZ ? { t: VORSATZ + "  ", farbe: S.farben.vorsatz, gewicht: 400 } : null;
  let gruppen;
  if (eintrag.bereich === "individuell") {
    gruppen = [[datum], [seg(bereichName(eintrag), "name")]];
  } else {
    const sorte = String(eintrag.sorte || STANDARD_SORTE || "").trim();
    const phase = phaseFuer(eintrag.zeit.slice(0, 10), phasen);
    gruppen = sorte ? [[seg(sorte, "sorte")], [datum]] : [[datum]];
    if (phase) gruppen.push([seg(phase, "phase")]);
  }
  const titel = eintrag.art === "collage" ? String(eintrag.titel || "").replace(/\s+/g, " ").trim() : "";
  if (titel) gruppen.unshift([seg(titel, "titel")]);
  const rechts = [];
  sichtbareWerte(eintrag.werte, eintrag).filter((w) => w.wert && w.wert !== "–").forEach((w, i) => {
    if (i) rechts.push({ t: S.trennText, farbe: S.farben.trenner, gewicht: 400 });
    rechts.push(seg(w.wert + " " + w.einheit, "wert"));
  });
  const rb = (gr) => (rechts.length ? segBreite(ctx, S, rechts, gr) + 40 : 0);

  // 1. Vorsatz (falls vorhanden) in der Zeile, direkt vor dem Datum
  const inline = vorsatz ? gruppen.map((g) => (g.some((s) => s.istDatum) ? [vorsatz, ...g] : g)) : gruppen;
  for (let gr = S.maxGr; gr >= (vorsatz ? S.inlineMin : S.minGr); gr--) {
    if (gruppenBreite(ctx, S, inline, gr) + rb(gr) <= textB)
      return { gr, vorsatzOben: false, zeilen: [{ gruppen: inline, rechts }] };
  }
  // 2. Vorsatz als kleine Zeile über dem Datum, Angaben in einer Zeile
  for (let gr = S.maxGr; vorsatz && gr >= S.minGr; gr--) {
    if (gruppenBreite(ctx, S, gruppen, gr) + rb(gr) <= textB)
      return { gr, vorsatzOben: true, zeilen: [{ gruppen, rechts }] };
  }
  // 3. umbrechen: Angaben auf mehrere Zeilen, Werte rechts in der letzten Zeile (oder eigener Zeile)
  const gr = S.minGr, zeilen = [];
  let akt = [];
  for (const g of gruppen) {
    if (akt.length && gruppenBreite(ctx, S, [...akt, g], gr) > textB) { zeilen.push({ gruppen: akt, rechts: [] }); akt = []; }
    akt.push(g);
  }
  zeilen.push({ gruppen: akt, rechts: [] });
  if (rechts.length) {
    const letzte = zeilen[zeilen.length - 1];
    if (gruppenBreite(ctx, S, letzte.gruppen, gr) + rb(gr) <= textB) letzte.rechts = rechts;
    else zeilen.push({ gruppen: [], rechts });
  }
  return { gr, vorsatzOben: !!vorsatz, zeilen };
}

/* Senkrechte Lage (Grundlinien) und Höhe der Leiste */
function leisteMasse(aufbau, zusatz, S, ort) {
  const vorsatzY = S.vorsatzZeile;
  const erste = aufbau.vorsatzOben ? vorsatzY + S.vorsatzAbstand : S.ersteZeile;
  const zeilenY = aufbau.zeilen.map((_, i) => erste + i * S.zeilenAbstand);
  const letzteHaupt = zeilenY[zeilenY.length - 1];
  const zusatzY = zusatz.map((_, i) => letzteHaupt + S.zusatzAbstand + i * S.zusatzZeile);
  const letzte = zusatzY.length ? zusatzY[zusatzY.length - 1] : letzteHaupt;
  if (S.zentriert) {
    // Schwarz-Gold: Text senkrecht mittig im Bereich neben der Goldlinie (S.ring): bei der Leiste unten unter der Linie bis zum
    // Bildende, bei der Leiste oben vom Bildanfang bis zur Linie; Leiste mindestens S.minHoehe
    const oben = aufbau.vorsatzOben ? vorsatzY - 0.73 * kleinGr(S, aufbau.gr) : erste - 0.73 * aufbau.gr;
    const inhalt = letzte - oben + (zusatzY.length ? 0.22 * S.zusatzSchrift : 0);
    const hoehe = Math.max(S.minHoehe, S.ring + 2 * S.randMin + inhalt);
    const rand = ort === "oben" ? 0 : S.ring;   // Abstand von der Oberkante der Leiste bis zum Textbereich
    const v = rand + (hoehe - S.ring - inhalt) / 2 - oben;
    return { vorsatzY: vorsatzY + v, zeilenY: zeilenY.map((y) => y + v), zusatzY: zusatzY.map((y) => y + v), hoehe,
      mitte: rand + (hoehe - S.ring) / 2 };
  }
  return { vorsatzY, zeilenY, zusatzY, hoehe: Math.max(S.minHoehe, letzte + S.unten) };
}

/* Komplette Leiste vorbereiten (für Geometrie und Zeichnen identisch); ort = "unten" (Standard) oder "oben" */
function leistePlan(eintrag, phasen, S, textB, ort) {
  const aufbau = leisteAufbau(eintrag, phasen, S, textB);
  const zusatz = zusatzZeilen(eintrag, textB, S);
  return { S, textB, aufbau, zusatz, masse: leisteMasse(aufbau, zusatz, S, ort) };
}

/* Rechtecke aller Textstücke der waagerechten Leiste (Bildpunkte, für Tests und die Prüfung "nichts abgeschnitten");
   oben = Oberkante der Leiste, textX = linke Textkante. Gleiche Rechnung wie leisteTextZeichnen. */
function leisteTextRechtecke(plan, oben, textX) {
  const { S, textB, aufbau, zusatz, masse } = plan;
  const ctx = MESS_CTX, gr = aufbau.gr, aus = [];
  const rechteck = (x, grundlinie, px, b, text) => aus.push({ x, y: grundlinie - 0.73 * px, b, h: 0.95 * px, t: text });
  ctx.save();
  sperrenSetzen(ctx, S);
  aufbau.zeilen.forEach((z, i) => {
    const y = oben + masse.zeilenY[i];
    let x = textX;
    const text = [];
    z.gruppen.forEach((g, gi) => {
      if (gi) { x += trennBreite(ctx, S, gr); text.push("·"); }
      if (aufbau.vorsatzOben && i === 0 && g.some((s) => s.istDatum)) {
        ctx.font = "400 " + kleinGr(S, gr) + "px " + SCHRIFT;
        rechteck(x, oben + masse.vorsatzY, kleinGr(S, gr), ctx.measureText(VORSATZ).width, VORSATZ);
        sperrenSetzen(ctx, S);
      }
      x += segBreite(ctx, S, g, gr);
      text.push(g.map((s) => s.t).join(""));
    });
    if (z.gruppen.length) rechteck(textX, y, gr, x - textX, text.join(" "));
    if (z.rechts.length) {
      const w = segBreite(ctx, S, z.rechts, gr);
      rechteck(textX + textB - w, y, gr, w, z.rechts.map((s) => s.t).join(""));
    }
  });
  if (aufbau.vorsatzOben && !aufbau.zeilen[0].gruppen.some((g) => g.some((s) => s.istDatum))) {
    ctx.font = "400 " + kleinGr(S, gr) + "px " + SCHRIFT;
    rechteck(textX, oben + masse.vorsatzY, kleinGr(S, gr), ctx.measureText(VORSATZ).width, VORSATZ);
  }
  ctx.font = S.gewicht.zusatz + " " + S.zusatzSchrift + "px " + SCHRIFT;
  sperrenSetzen(ctx, S);
  zusatz.forEach((z, i) => rechteck(textX, oben + masse.zusatzY[i], S.zusatzSchrift, ctx.measureText(z).width, z));
  ctx.restore();
  return aus;
}

/* ---------- Senkrechte Leiste (links/rechts) ----------
   Absätze untereinander, Schrift waagerecht: Sorte/Titel/Name, Vorsatz klein, Datum mit Uhrzeit, Phase, Werte, Text.
   Jeder Absatz wird an Wortgrenzen auf die Spaltenbreite umbrochen; nichts wird abgeschnitten (ein einzelnes zu langes Wort wird
   notfalls getrennt, hart = true). */
function spalteAbsaetze(eintrag, phasen, S) {
  const kopf = (txt, art) => (S.kopf && ["sorte", "titel", "name"].includes(art)
    ? { t: txt.toLocaleUpperCase("de"), farbe: S.farben[art], gewicht: S.gewicht[art], sperrenEm: 0.25 }
    : { t: txt, farbe: S.farben[art], gewicht: S.gewicht[art] });
  const liste = [];
  const titel = eintrag.art === "collage" ? String(eintrag.titel || "").replace(/\s+/g, " ").trim() : "";
  if (titel) liste.push({ ...kopf(titel, "titel"), art: "kopf" });
  if (eintrag.bereich === "individuell") liste.push({ ...kopf(bereichName(eintrag), "name"), art: "kopf" });
  else {
    const sorte = String(eintrag.sorte || STANDARD_SORTE || "").trim();
    if (sorte) liste.push({ ...kopf(sorte, "sorte"), art: "kopf" });
  }
  if (VORSATZ) liste.push({ t: VORSATZ, farbe: S.farben.vorsatz, gewicht: 400, art: "klein" });
  liste.push({ ...kopf(datumText(eintrag.zeit, false) + " " + uhrzeitText(eintrag), "datum"), art: "haupt" });
  if (eintrag.bereich !== "individuell") {
    const phase = phaseFuer(eintrag.zeit.slice(0, 10), phasen);
    if (phase) liste.push({ ...kopf(phase, "phase"), art: "haupt" });
  }
  sichtbareWerte(eintrag.werte, eintrag).filter((w) => w.wert && w.wert !== "–")
    .forEach((w) => liste.push({ ...kopf(w.wert + " " + w.einheit, "wert"), art: "haupt" }));
  const zus = zusatzText(eintrag);
  if (zus) liste.push({ t: zus, farbe: S.farben.zusatz, gewicht: S.gewicht.zusatz, art: "zusatz" });
  return liste;
}

/* Ein Absatz in Zeilen der Breite b (px = Schriftgröße); gibt { zeilen:[Text], hart } zurück */
function spalteUmbruch(ab, px, S, b) {
  const ctx = MESS_CTX;
  ctx.font = ab.gewicht + " " + px + "px " + SCHRIFT;
  if ("letterSpacing" in ctx) ctx.letterSpacing = (ab.sperrenEm ? ab.sperrenEm * px : ab.art === "zusatz" ? S.sperren || 0 : S.sperren || 0) + "px";
  const breite = (s) => ctx.measureText(s).width;
  const zeilen = [];
  let zeile = "", hart = false;
  for (let wort of ab.t.split(" ").filter((w) => w !== "")) {
    while (breite(wort) > b + 0.01) {
      hart = true;
      if (zeile) { zeilen.push(zeile); zeile = ""; }
      let n = wort.length - 1;
      while (n > 1 && breite(wort.slice(0, n)) > b) n--;
      zeilen.push(wort.slice(0, n));
      wort = wort.slice(n);
    }
    const probe = zeile ? zeile + " " + wort : wort;
    if (zeile && breite(probe) > b) { zeilen.push(zeile); zeile = wort; } else zeile = probe;
  }
  if (zeile) zeilen.push(zeile);
  sperrenSetzen(ctx, S);
  return { zeilen, hart };
}

/* Plan der senkrechten Leiste bei Schriftgröße gr und Textbreite b:
   zeilen = [{ t, px, font, sperren, farbe, y (Grundlinie ab Oberkante des Textblocks), b (Breite) }], hoehe = Höhe des Textblocks */
function spaltePlan(eintrag, phasen, S, b, gr) {
  const ctx = MESS_CTX;
  const zeilen = [];
  let hart = false, y = 0, erste = true, vorKlein = false;
  for (const ab of spalteAbsaetze(eintrag, phasen, S)) {
    const px = ab.art === "klein" ? kleinGr(S, gr) : ab.art === "zusatz" ? S.zusatzSchrift : gr;
    const u = spalteUmbruch(ab, px, S, b);
    hart = hart || u.hart;
    const schritt = Math.round(px * 1.3);
    const luecke = Math.round(gr * (ab.art === "zusatz" ? 0.9 : 0.5));
    u.zeilen.forEach((text, i) => {
      if (erste) y = 0.73 * px;
      else if (i === 0) y += vorKlein ? Math.round(px * 1.2) : schritt + luecke;   // nach dem kleinen Vorsatz dicht, sonst mit Absatzabstand
      //
      else y += schritt;
      erste = false;
      const sperren = ab.sperrenEm ? ab.sperrenEm * px : S.sperren || 0;
      const font = ab.gewicht + " " + px + "px " + SCHRIFT;
      ctx.font = font;
      if ("letterSpacing" in ctx) ctx.letterSpacing = sperren + "px";
      zeilen.push({ t: text, px, font, sperren, farbe: ab.farbe, y, b: ctx.measureText(text).width });
    });
    vorKlein = ab.art === "klein";
  }
  sperrenSetzen(ctx, S);
  const letzte = zeilen[zeilen.length - 1];
  return { gr, b, zeilen, hart, hoehe: letzte ? letzte.y + 0.22 * letzte.px : 0 };
}

/* Textrechtecke der senkrechten Leiste in Bildpunkten; x0/y0 = linke obere Ecke des Textblocks */
function spalteTextRechtecke(plan, x0, y0) {
  return plan.zeilen.map((z) => ({ x: x0, y: y0 + z.y - 0.73 * z.px, b: z.b, h: 0.95 * z.px, t: z.t }));
}
function spalteTextZeichnen(ctx, plan, x0, y0) {
  ctx.save();
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  for (const z of plan.zeilen) {
    ctx.font = z.font;
    if ("letterSpacing" in ctx) ctx.letterSpacing = z.sperren + "px";
    ctx.fillStyle = z.farbe;
    ctx.fillText(z.t, x0, y0 + z.y);
  }
  ctx.restore();
}

function segZeichnen(ctx, S, seg, gr, x, y) {
  for (const s of seg) {
    ctx.font = segFont(S, s, gr);
    segSperren(ctx, S, s, gr);
    ctx.fillStyle = s.farbe;
    ctx.fillText(s.t, x, y);
    x += ctx.measureText(s.t).width;
  }
  sperrenSetzen(ctx, S);
  return x;
}

/* Text der Leiste zeichnen; oben = Oberkante der Leiste, textX = linke Textkante */
function leisteTextZeichnen(ctx, plan, oben, textX) {
  const { S, textB, aufbau, zusatz, masse } = plan;
  const gr = aufbau.gr;
  ctx.save();
  sperrenSetzen(ctx, S);
  ctx.textBaseline = "alphabetic";
  aufbau.zeilen.forEach((z, i) => {
    const y = oben + masse.zeilenY[i];
    let x = textX;
    z.gruppen.forEach((g, gi) => {
      if (gi) {
        ctx.font = "400 " + gr + "px " + SCHRIFT;
        ctx.fillStyle = S.farben.trenner;
        ctx.fillText(S.trennText, x, y);
        x += ctx.measureText(S.trennText).width;
      }
      if (aufbau.vorsatzOben && i === 0 && g.some((s) => s.istDatum)) {
        ctx.font = "400 " + kleinGr(S, gr) + "px " + SCHRIFT;
        ctx.fillStyle = S.farben.vorsatz;
        ctx.fillText(VORSATZ, x, oben + masse.vorsatzY);
      }
      x = segZeichnen(ctx, S, g, gr, x, y);
    });
    if (z.rechts.length) segZeichnen(ctx, S, z.rechts, gr, textX + textB - segBreite(ctx, S, z.rechts, gr), y);
  });
  if (aufbau.vorsatzOben && !aufbau.zeilen[0].gruppen.some((g) => g.some((s) => s.istDatum))) {
    ctx.font = "400 " + kleinGr(S, gr) + "px " + SCHRIFT;
    ctx.fillStyle = S.farben.vorsatz;
    ctx.fillText(VORSATZ, textX, oben + masse.vorsatzY);
  }
  ctx.font = S.gewicht.zusatz + " " + S.zusatzSchrift + "px " + SCHRIFT;
  ctx.fillStyle = S.farben.zusatz;
  zusatz.forEach((z, i) => ctx.fillText(z, textX, oben + masse.zusatzY[i]));
  ctx.restore();
}

/* ---------- Bild mit Rahmen (Ansicht, Vorschau, Übersicht und gespeichertes Bild) ---------- */

/* Geometrie des Bildes (alle Maße in Punkten, die Breite ist immer BILD_BREITE).
   Rahmen F ringsum, die Leiste liegt an einer Kante (unten/oben als Streifen, links/rechts als Spalte), dazwischen die Fotofläche.
   - Original: Höhe ergibt sich aus den Fotos (bei der Spalte mindestens so hoch wie ihr Text).
   - 16:9 quer / 9:16 hoch: feste Höhe; die Fotos werden ohne Beschnitt so groß wie möglich mittig in die freie Fläche gesetzt,
     der Rest bleibt Rahmen. Nur wenn der Leistentext sonst nicht hineinpasst, wird das Bild höher (formatErweitert).
   - Collage im Original: Fotofläche in der Zielform (Format 4:5/1:1/16:9), Fotoblock mittig, Rest = Lückenfüller (Blau mit Goldlinie
     und Schwarz-Gold: Block füllt die Breite).
   bilder: je Platz ein Bild (oder gedrehte Hülle) oder null (leerer Platz). opt.ohneLeiste: nur Rahmen und Fotos (Anordnungs-Bildchen).
   Rückgabe unter anderem: breite, hoehe, F, R, pos, formatSchluessel, formatErweitert, textBestimmt, innen (Fotofläche), block,
   rechtecke, leistenFlaeche, textRechtecke (alle Textstücke), logoLage, logoBild, leiste (waagerecht) bzw. spalte (senkrecht). */
function geometrieMitRahmen(eintrag, bilder, phasen, opt) {
  opt = opt || {};
  const R = rahmenJetzt(), st = R.stil, F = R.F, sg = !!st.schwarzgold, W = BILD_BREITE;
  const A = ausgabeFuer(eintrag);
  const format = opt.ohneLeiste ? "original" : A.format, pos = opt.ohneLeiste ? "unten" : A.leiste;
  const fmt = FORMATE.find((f) => f[0] === format);
  const original = format === "original";
  const logo = sg && opt.ohneLeiste ? null : logoAktiv(A.logo);
  const ring = sg ? SG.ring * Z : 0;
  const anzahl = Math.max(1, eintrag.fotos.length);
  const plaetze = Array.from({ length: anzahl }, (_, i) => (bilder && bilder[i]) || null);
  const collage = eintrag.art === "collage";
  const steg = collage ? (st.eng ? st.fuge : Math.max(st.fuge, Math.round(F * 0.3))) : (st.eng ? st.steg : Math.max(st.steg, Math.round(F * 0.3)));
  const anordnung = collage ? "" : anordnungFuer("eintrag", anzahl, eintrag.anordnung);

  // Fotos in eine Fläche setzen: box {x,y,b} (Höhe ergibt sich aus den Fotos) oder {x,y,b,h} (feste Fläche, Fotoblock mittig eingepasst)
  const setzen = (box) => {
    if (!collage) {
      const f = fotoFelder(rasterBaum(anordnung), plaetze, steg, box);
      return { f, innen: box.h ? box : { ...box, h: f.block.h }, id: anordnung };
    }
    if (box.h) {
      const f = collageFelder(anzahl, eintrag.anordnung, plaetze, steg, box);
      return { f, innen: box, id: f.id };
    }
    const fo = collageFormat(eintrag.format);
    let innen = { ...box, h: Math.round(box.b / fo[2]) };
    let f = collageFelder(anzahl, eintrag.anordnung, plaetze, steg, innen);
    if (st.eng) {
      // Fotoblock füllt die ganze Breite, kein Lückenfüller (das Format wählt nur die Aufteilung)
      const a = COLLAGE_ANORDNUNGEN[collageAnzahl(anzahl)].find((x) => x[0] === f.id);
      if (a) {
        f = { ...fotoFelder(a[2], plaetze, steg, { x: box.x, y: box.y, b: box.b }), id: f.id };
        innen = { ...box, h: f.block.h };
      }
    }
    return { f, innen, id: f.id };
  };

  let H, strip, res, leiste = null, spalte = null, textRechtecke, logoLage = null, textOben = 0, textX = 0;
  let erweitert = false, textBestimmt = false;
  const rundesLogo = () => {
    const dm = SG.logo * Z;
    return { dm };
  };

  if (pos === "unten" || pos === "oben") {
    // ---- Leiste als Streifen oben oder unten über die ganze Breite ----
    const logoPlatz = sg && logo ? (SG.logo + 28) * Z : 0;
    const textB = (st.einzug ? W - 2 * (F + st.einzug) : W - 2 * F) - logoPlatz;
    leiste = leistePlan(eintrag, phasen, R.S, textB, pos);
    const versatz = Math.round(F * st.leiste);
    const bandH = Math.max(Math.round(F * st.unten), versatz + leiste.masse.hoehe);
    const innenB = W - 2 * F;
    if (original) {
      res = setzen({ x: F, y: pos === "oben" ? bandH : F, b: innenB });
      H = pos === "oben" ? bandH + res.innen.h + F : F + res.innen.h + bandH;
    } else {
      H = Math.round(W / fmt[3]);
      const frei = H - F - bandH;
      if (frei < MIN_FOTOFLAECHE) { H += MIN_FOTOFLAECHE - frei; erweitert = true; }
      res = setzen({ x: F, y: pos === "oben" ? bandH : F, b: innenB, h: H - F - bandH });
    }
    strip = { x: 0, y: pos === "oben" ? 0 : H - bandH, b: W, h: bandH };
    textOben = strip.y + (pos === "oben" && sg ? 0 : versatz);
    textX = F + st.einzug;
    textRechtecke = leisteTextRechtecke(leiste, textOben, textX);
    if (logo) {
      if (sg) {
        const dm = rundesLogo().dm;
        const cx = W - F - st.einzug - dm / 2, cy = strip.y + leiste.masse.mitte;
        logoLage = { x: cx - dm / 2, y: cy - dm / 2, b: dm, h: dm, rund: true };
      } else logoLage = logoRechteck(res.f.block, R.logoEcke, logo);
    }
  } else {
    // ---- Leiste als senkrechte Spalte links oder rechts ----
    const links = pos === "links";
    const pad = Math.max(16, Math.round(F));                          // Abstand Text -> Bildkante
    const innenRand = ring + Math.max(10, Math.round(F * 0.6));       // Abstand Text -> Fotos
    const oben0 = Math.round(F + ring) + 6;                           // Abstand Bildkante oben/unten -> Text bzw. Logo
    const logoPlatz = sg && logo ? Math.round(SG.logo * Z) + Math.round(18 * Z) : 0;
    const S = R.S;
    const festH = original ? 0 : Math.round(W / fmt[3]);
    // Spaltenbreite und Schriftgröße: möglichst schmal und groß; bei festem Format muss der Text in die Höhe passen
    const probieren = (grMin) => {
      for (const anteil of SPALTEN_ANTEILE) {
        const b = Math.round(W * anteil), textB = b - pad - innenRand;
        for (let gr = S.maxGr; gr >= grMin; gr--) {
          const p = spaltePlan(eintrag, phasen, S, textB, gr);
          if (p.hart) continue;
          if (!festH || oben0 * 2 + p.hoehe + logoPlatz <= festH) return { b, textB, p };
        }
      }
      return null;
    };
    let wahl = probieren(S.inlineMin) || probieren(S.minGr);
    if (!wahl) {
      const b = Math.round(W * SPALTEN_ANTEILE[SPALTEN_ANTEILE.length - 1]), textB = b - pad - innenRand;
      wahl = { b, textB, p: spaltePlan(eintrag, phasen, S, textB, S.minGr) };
    }
    const colB = wahl.b, brauch = oben0 * 2 + wahl.p.hoehe + logoPlatz;
    const fotoB = W - colB - F, fotoX = links ? colB : F;
    if (original) {
      res = setzen({ x: fotoX, y: F, b: fotoB });
      H = res.innen.h + 2 * F;
      if (brauch > H) { H = Math.ceil(brauch); textBestimmt = true; res = setzen({ x: fotoX, y: F, b: fotoB, h: H - 2 * F }); }
    } else {
      H = festH;
      if (brauch > H) { H = Math.ceil(brauch); erweitert = true; }
      res = setzen({ x: fotoX, y: F, b: fotoB, h: H - 2 * F });
    }
    strip = { x: links ? 0 : W - colB, y: 0, b: colB, h: H };
    textX = links ? pad : W - colB + innenRand;
    textOben = oben0;
    spalte = wahl.p;
    textRechtecke = spalteTextRechtecke(spalte, textX, textOben);
    if (logo) {
      if (sg) {
        const dm = rundesLogo().dm;
        const cx = textX + wahl.textB / 2, cy = H - oben0 - dm / 2;
        logoLage = { x: cx - dm / 2, y: cy - dm / 2, b: dm, h: dm, rund: true };
      } else logoLage = logoRechteck(res.f.block, R.logoEcke, logo);
    }
  }
  const innen = res.innen;
  return {
    breite: W, hoehe: H, F, R, pos, formatSchluessel: format, formatErweitert: erweitert, textBestimmt,
    leiste, spalte, innen, steg, textOben, textX,
    aussen: { x: 0, y: 0, b: W, h: innen.h + 2 * F },
    rechtecke: res.f.felder.slice(0, anzahl), block: res.f.block, leer: res.f.leer, anordnung: collage ? res.id : anordnung,
    format: collage ? collageFormat(eintrag.format)[0] : "",
    band: strip, leistenFlaeche: strip, textRechtecke, logoLage, logoBild: logoLage ? logo : null,
    wzFlaeche: original ? innen : res.f.block,
  };
}

/* Faktor, mit dem das Bild auf die gewählte Größe (lange Seite in Pixel) kommt */
function groesseSkala(eintrag, bilder, phasen, groesse) {
  const g = geometrieMitRahmen(eintrag, bilder, phasen);
  return bildGroesse(groesse)[2] / Math.max(g.breite, g.hoehe);
}

/* Bild mit Rahmen zeichnen. skala: Vergrößerung des ganzen Bildes (Rahmen, Leiste, Schrift und Logo wachsen mit),
   1 = Grundgröße 1200 breit. opt.ohneLeiste: nur Rahmen und Fotos (kleine Bildchen der Anordnungs-Auswahl). */
function eintragMitRahmenZeichnen(canvas, eintrag, bilder, phasen, skala, opt) {
  opt = opt || {};
  const s = skala || 1;
  const g = geometrieMitRahmen(eintrag, bilder, phasen, opt);
  const R = g.R, st = R.stil;
  const hoehe = opt.ohneLeiste ? g.aussen.h : g.hoehe;
  canvas.width = Math.max(1, Math.round(g.breite * s));
  canvas.height = Math.max(1, Math.round(hoehe * s));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error(t("Bild zu groß für diesen Browser"));
  ctx.setTransform(s, 0, 0, s, 0, 0);
  ctx.imageSmoothingQuality = "high";

  if (R.schluessel === "schwarzgold") {
    schwarzGoldZeichnen(ctx, g, bilder, hoehe, s, opt);   // alles in ganzen Geräte-Pixeln (scharf)
  } else {
  // Rahmen, Fotofläche mit Lückenfüller, Fugen in Rahmenfarbe
  ctx.fillStyle = R.farbe;
  ctx.fillRect(0, 0, g.breite, hoehe);
  // Bei festem Format (16:9, 9:16) füllt der Rahmen die freie Fläche; im Original gilt der gewählte Lückenfüller
  ctx.fillStyle = g.formatSchluessel === "original" ? R.fueller : R.farbe;
  ctx.fillRect(g.innen.x, g.innen.y, g.innen.b, g.innen.h);
  const B = g.block;
  if (g.rechtecke.length > 1) { ctx.fillStyle = R.farbe; ctx.fillRect(B.x, B.y, B.b, B.h); }

  g.rechtecke.forEach((r, i) => fotoZeichnen(ctx, bilder[i], r, R.dunkel ? mischen(R.farbe, "#ffffff", 0.12) : mischen(R.farbe, "#000000", 0.1)));

  if (R.schluessel === "blaugold") {
    // feine Goldlinie außen um jedes Foto (liegt im Rand, nie auf dem Foto)
    const lw = st.linie;
    ctx.strokeStyle = st.gold;
    ctx.lineWidth = lw;
    g.rechtecke.forEach((r) => ctx.strokeRect(r.x - lw / 2, r.y - lw / 2, r.b + lw, r.h + lw));
  } else if (R.schluessel === "schlicht") {
    if (eintrag.art === "collage") trennlinienZeichnen(ctx, g, R.akzent);
    // feine Linie innen am Rahmen (liegt auf dem Rahmen, nicht auf dem Foto)
    ctx.strokeStyle = R.akzent;
    ctx.lineWidth = 1;
    const lr = g.formatSchluessel === "original" ? g.innen : g.block;
    ctx.strokeRect(lr.x - 0.5, lr.y - 0.5, lr.b + 1, lr.h + 1);
  } else if (R.schluessel === "passepartout") {
    // Schnittkante des Passepartouts (hell) um jede Öffnung, außen dünne dunkle Linie
    ctx.strokeStyle = R.dunkel ? mischen(R.farbe, "#ffffff", 0.25) : mischen(R.farbe, "#ffffff", 0.7);
    ctx.lineWidth = 1.5;
    g.rechtecke.forEach((r) => ctx.strokeRect(r.x - 0.75, r.y - 0.75, r.b + 1.5, r.h + 1.5));
    ctx.strokeStyle = "#1c1d22";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, g.breite - 2, hoehe - 2);
  } else {
    // Galerie: feine goldene Linie um jedes Foto
    const a = Math.min(4, Math.max(2, g.steg / 3));
    ctx.strokeStyle = st.gold;
    ctx.lineWidth = 1.2;
    g.rechtecke.forEach((r) => ctx.strokeRect(r.x - a, r.y - a, r.b + 2 * a, r.h + 2 * a));
  }
  logoZeichnen(ctx, g.logoLage, g.logoBild);
  }
  if (!opt.ohneLeiste && !opt.ohneWasserzeichen) wasserzeichenZeichnen(ctx, g.wzFlaeche, R.logoEcke);
  if (!opt.ohneLeiste) {
    if (g.spalte) spalteTextZeichnen(ctx, g.spalte, g.textX, g.textOben);
    else leisteTextZeichnen(ctx, g.leiste, g.textOben, g.textX);
  }
  return g;
}

/* ---------- Schwarz-Gold ---------- */
/* Carbon-Gewebe (Schachbrett-Webung): Kachel aus 2x2 Zellen, abwechselnd waagrechte und senkrechte Fäden, Grundton #030303,
   Fadenmitte bis #141414. Die Kachel hat ganze Pixel und wird ohne Skalierung ausgelegt (scharf). */
const CARBON_KACHELN = {};
function carbonKachel(zelle) {
  if (CARBON_KACHELN[zelle]) return CARBON_KACHELN[zelle];
  const n = zelle * 2, c = document.createElement("canvas");
  c.width = c.height = n;
  const x = c.getContext("2d"), id = x.createImageData(n, n);
  for (let py = 0; py < n; py++) for (let px = 0; px < n; px++) {
    const u = ((px % zelle) + 0.5) / zelle, v = ((py % zelle) + 0.5) / zelle;
    const waagrecht = (Math.floor(px / zelle) + Math.floor(py / zelle)) % 2 === 0;
    const t = Math.abs((waagrecht ? v : u) - 0.5) * 2;      // 0 = Fadenmitte, 1 = Fadenrand
    const l = Math.round(0x14 - (0x14 - 0x03) * Math.pow(t, 1.5));
    const i = (py * n + px) * 4;
    id.data[i] = id.data[i + 1] = id.data[i + 2] = l; id.data[i + 3] = 255;
  }
  x.putImageData(id, 0, 0);
  return (CARBON_KACHELN[zelle] = c);
}
/* weicher diagonaler Goldverlauf (dunkles bis helles Gold) über ein Rechteck */
function goldVerlauf(ctx, x0, y0, x1, y1) {
  const v = ctx.createLinearGradient(x0, y0, x1, y1);
  GOLD_STOPS.forEach(([p, c]) => v.addColorStop(p, c));
  return v;
}
/* Gerätepixel je Pixel der 1900er Vorlage und ganzzahlige Linienbreiten (kleine Vorschaubilder: nur eine feine Goldlinie) */
function sgMasse(breitePx) {
  const p = breitePx / 1900, klein = p < 0.45;
  const aussen = klein ? 1 : Math.max(1, Math.round(SG.aussen * p));
  const schwarz = klein ? 0 : Math.max(1, Math.round(SG.schwarz * p));
  const innen = klein ? 0 : Math.max(1, Math.round(SG.innen * p));
  return { p, zelle: Math.max(2, Math.round(SG.zelle * p)), aussen, schwarz, innen, ring: aussen + schwarz + innen };
}
/* Zeichnet Rand, Fotos mit Doppellinie und das runde Logo in Geräte-Pixeln (Transformation 1:1, Koordinaten gerundet). */
function schwarzGoldZeichnen(ctx, g, bilder, hoehe, s, opt) {
  const W = Math.round(g.breite * s), H = Math.round(hoehe * s);
  const m = sgMasse(W);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = ctx.createPattern(carbonKachel(m.zelle), "repeat");
  ctx.fillRect(0, 0, W, H);
  const d = g.rechtecke.map((r) => ({ x0: Math.round(r.x * s), y0: Math.round(r.y * s), x1: Math.round((r.x + r.b) * s), y1: Math.round((r.y + r.h) * s) }));
  if (d.length > 1) {   // Lücken zwischen den Fotos: reines Schwarz
    const bx0 = Math.round(g.block.x * s), by0 = Math.round(g.block.y * s);
    ctx.fillStyle = "#000000";
    ctx.fillRect(bx0, by0, Math.round((g.block.x + g.block.b) * s) - bx0, Math.round((g.block.y + g.block.h) * s) - by0);
  }
  const rechteck = (a, n) => [a.x0 - n, a.y0 - n, a.x1 - a.x0 + 2 * n, a.y1 - a.y0 + 2 * n];
  d.forEach((a, i) => {
    const v = goldVerlauf(ctx, a.x0 - m.ring, a.y0 - m.ring, a.x1 + m.ring, a.y1 + m.ring);
    ctx.fillStyle = v; ctx.fillRect(...rechteck(a, m.ring));                       // außen Gold
    if (m.schwarz) { ctx.fillStyle = "#000000"; ctx.fillRect(...rechteck(a, m.ring - m.aussen)); }   // Schwarz
    if (m.innen) { ctx.fillStyle = v; ctx.fillRect(...rechteck(a, m.innen)); }     // innen Gold
    fotoZeichnen(ctx, bilder[i], { x: a.x0, y: a.y0, b: a.x1 - a.x0, h: a.y1 - a.y0 }, "#1a1a1a");
  });
  if (!opt.ohneLeiste && g.logoLage && g.logoBild) {
    // rundes Logo mit Goldring in der Leiste (waagerecht: rechts, senkrecht: unten in der Spalte)
    const logoBild = g.logoBild;
    const dm = Math.round(g.logoLage.b * s / 2) * 2, ringL = Math.max(1, Math.round(SG.logoRing * m.p));
    const cx = Math.round((g.logoLage.x + g.logoLage.b / 2) * s), cy = Math.round((g.logoLage.y + g.logoLage.h / 2) * s);
    ctx.beginPath(); ctx.arc(cx, cy, dm / 2, 0, Math.PI * 2);
    ctx.fillStyle = goldVerlauf(ctx, cx - dm / 2, cy - dm / 2, cx + dm / 2, cy + dm / 2); ctx.fill();
    const di = dm - 2 * ringL;
    ctx.beginPath(); ctx.arc(cx, cy, di / 2, 0, Math.PI * 2);
    ctx.fillStyle = "#0b0b0b"; ctx.fill();
    ctx.save();
    ctx.clip();
    const lh = di * 0.96, lb = lh * logoBild.naturalWidth / logoBild.naturalHeight;
    ctx.drawImage(logoBild, cx - lb / 2, cy - lh / 2, lb, lh);
    ctx.restore();
  }
  ctx.restore();
}

/* Ansicht, Editor-Vorschau und Übersichtsbild: dasselbe Bild in Grundgröße.
   opt.nummern: Platznummern zeigen (nur Editor-Vorschau), opt.markiert: Index des hervorgehobenen Feldes */
function eintragZeichnen(canvas, eintrag, bilder, phasen, opt) {
  opt = opt || {};
  const g = eintragMitRahmenZeichnen(canvas, eintrag, bilder, phasen, 1);
  if (opt.nummern) {
    const ctx = canvas.getContext("2d");
    g.rechtecke.forEach((r, i) => markierungZeichnen(ctx, r, i + 1, !bilder[i], opt.markiert === i));
  }
  return g;
}

/* Kleines Bildchen einer Anordnung (Auswahl im Editor): Rahmen und Fotos ohne Leiste, breite in Pixel */
function anordnungsBild(eintrag, bilder, anordnung, breite) {
  const c = document.createElement("canvas");
  eintragMitRahmenZeichnen(c, { ...eintrag, anordnung }, bilder, [], (breite || 150) / BILD_BREITE, { ohneLeiste: true });
  return c;
}

/* Schlicht, Collage: feine Linie in der Mitte jeder Trennfuge (nur innerhalb des Fotoblocks) */
function trennlinienZeichnen(ctx, g, farbe) {
  const d = g.steg / 2;
  ctx.save();
  ctx.beginPath();
  ctx.rect(g.block.x, g.block.y, g.block.b, g.block.h);
  ctx.clip();
  ctx.strokeStyle = farbe;
  ctx.lineWidth = 1;
  g.rechtecke.forEach((f) => ctx.strokeRect(f.x - d, f.y - d, f.b + 2 * d, f.h + 2 * d));
  ctx.restore();
}

/* ---------- Steckbrief (Abschlusskarte; seit 2.0 im gewählten Format) ----------
   Zeichnung und Plan stehen hier (nicht in extras.js), damit sie ohne Oberfläche testbar und in anderen Fassungen nutzbar sind.
   daten = { titel, untertitel, zeilen: [[Name, Wert], ...] }, foto = Bild/Canvas oder null, format = "original" | "quer" | "hoch".
   Original: Höhe ergibt sich aus dem Inhalt. 9:16 hoch: gleiche Anordnung, Inhalt mittig, Zeilen etwas höher. 16:9 quer: links Titel und Foto,
   rechts die Zeilen. Nichts wird gekürzt oder beschnitten; nur bei extrem viel Text wird das feste Format höher (erweitert). */
const SB = { M: 64, zeile: 80, kopf: 190, fotoAbstand: 44, maxFoto: 1000, minFoto: 150, rahmen: 20,
  quer: { M: 48, spalte: 520, luecke: 48 } };

/* Text auf Breite umbrechen (Wortgrenzen, überlange Wörter hart), nie gekürzt */
function sbUmbruch(text, px, gewicht, breite) {
  const ctx = MESS_CTX;
  ctx.save();
  ctx.font = gewicht + " " + px + "px " + SCHRIFT;
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  const m = (s) => ctx.measureText(s).width;
  const zeilen = [];
  let zeile = "";
  for (let wort of String(text).split(/\s+/).filter(Boolean)) {
    while (wort.length > 1 && m(wort) > breite + 0.01) {
      if (zeile) { zeilen.push(zeile); zeile = ""; }
      let n = wort.length - 1;
      while (n > 1 && m(wort.slice(0, n)) > breite) n--;
      zeilen.push(wort.slice(0, n));
      wort = wort.slice(n);
    }
    const probe = zeile ? zeile + " " + wort : wort;
    if (zeile && m(probe) > breite) { zeilen.push(zeile); zeile = wort; } else zeile = probe;
  }
  if (zeile) zeilen.push(zeile);
  ctx.restore();
  return zeilen.length ? zeilen : [""];
}
function sbBreite(text, px, gewicht) {
  const ctx = MESS_CTX;
  ctx.save();
  ctx.font = gewicht + " " + px + "px " + SCHRIFT;
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  const b = ctx.measureText(String(text)).width;
  ctx.restore();
  return b;
}
/* Titel: erst eine Zeile (Schrift bis 30 verkleinern), sonst umbrochen mit höchstens maxZeilen Zeilen */
function sbTitel(text, breite, grMax, maxZeilen) {
  for (let gr = grMax; gr >= 30; gr -= 2) {
    const z = sbUmbruch(text, gr, 700, breite);
    if (z.length === 1) return { gr, zeilen: z };
  }
  for (let gr = Math.min(grMax, 56); gr >= 30; gr -= 2) {
    const z = sbUmbruch(text, gr, 700, breite);
    if (z.length <= maxZeilen) return { gr, zeilen: z };
  }
  return { gr: 30, zeilen: sbUmbruch(text, 30, 700, breite) };
}
/* Wert einer Zeile: möglichst groß in einer Zeile (bis 20 verkleinern), sonst umbrochen; zf = Verkleinerung der Zeilenhöhe */
function sbWert(text, name, breite, zf) {
  const nameB = sbBreite(name, Math.round(32 * zf), 400);
  const frei = breite - nameB - 24;
  for (let px = Math.round(40 * zf); px >= 20; px--) if (sbBreite(text, px, 700) <= frei) return { px, zeilen: [String(text)] };
  return { px: 20, zeilen: sbUmbruch(text, 20, 700, frei) };
}

/* Plan der Karte in Bildpunkten (Breite 1200): Höhe, Rahmenlinie, Texte mit Grundlinien, Foto, Zeilen. Alle Texte als Rechtecke in .texte. */
function steckbriefPlan(daten, foto, format) {
  const W = BILD_BREITE;
  const fmt = FORMATE.find((f) => f[0] === format) || FORMATE[0];
  const fest = fmt[0] !== "original";
  const festH = fest ? Math.round(W / fmt[3]) : 0;
  const fw = foto ? (foto.naturalWidth || foto.width) : 0, fh0 = foto ? (foto.naturalHeight || foto.height) : 0;
  const mitFoto = !!(foto && fw > 0 && fh0 > 0);
  const rows = daten.zeilen || [];
  const quer = fmt[0] === "quer";
  const M = quer ? SB.quer.M : SB.M;
  const texte = [];
  const plan = { breite: W, format: fmt[0], erweitert: false, texte, foto: null, zeilen: [], titel: null, label: null };

  // ---- Titel ----
  const spalteB = quer ? SB.quer.spalte : W - 2 * M;
  const tit = sbTitel(daten.titel, spalteB, quer ? 56 : 72, quer ? 3 : 2);
  const lh = Math.round(tit.gr * 1.15);
  const labelY = M + 26;
  const titelY0 = M + 26 + 20 + tit.gr;                    // erste Grundlinie
  const titelEnde = titelY0 + (tit.zeilen.length - 1) * lh;

  // ---- Zeilen vorbereiten (Höhe je Zeile) ----
  const zeilenBreite = quer ? W - M - (M + SB.quer.spalte + SB.quer.luecke) : W - 2 * M;
  const verfuegbar = quer ? Math.max(1, festH - 2 * M) : 0;
  const zHoehe = quer ? Math.min(SB.zeile, verfuegbar / Math.max(1, rows.length)) : SB.zeile;
  const zf = Math.min(1, zHoehe / SB.zeile);
  const vorb = rows.map(([name, wert]) => {
    const w = sbWert(wert, name, zeilenBreite, zf);
    const h = Math.max(zHoehe, w.zeilen.length > 1 ? w.zeilen.length * Math.round(w.px * 1.25) + 24 : 0);
    return { name, wert: w, h, nameGr: Math.round(32 * zf) };
  });
  if (quer && vorb.reduce((a, r) => a + r.h, 0) > verfuegbar) {
    // umbrochene Zeilen brauchen mehr Platz: die einzeiligen werden etwas niedriger (mindestens 48), bevor das Bild höher wird
    const mehr = vorb.filter((r) => r.wert.zeilen.length > 1), einfach = vorb.filter((r) => r.wert.zeilen.length === 1);
    const nz = (verfuegbar - mehr.reduce((a, r) => a + r.h, 0)) / Math.max(1, einfach.length);
    if (einfach.length && nz >= 48) einfach.forEach((r) => { r.h = Math.min(r.h, nz); });
  }
  const summe = vorb.reduce((a, r) => a + r.h, 0);

  let H, x0Z, yZ, fotoBox = null, off = 0;
  if (!quer) {
    const innen = W - 2 * M;
    const kopfH = Math.max(SB.kopf, 26 + 20 + tit.gr + (tit.zeilen.length - 1) * lh + 72);
    let fh = mitFoto ? Math.min(SB.maxFoto, Math.round(innen * fh0 / fw)) : 0;
    const gesamt = (fhx, sum) => M + kopfH + (mitFoto ? fhx + SB.fotoAbstand : 0) + sum + M - 12;
    let hges = gesamt(fh, summe);
    if (!fest) H = hges;
    else {
      H = festH;
      if (hges > festH && mitFoto) { fh = Math.max(SB.minFoto, fh - (hges - festH)); hges = gesamt(fh, summe); }
      if (hges > festH) { H = hges; plan.erweitert = true; }
      else {
        const mehr = Math.min(40, (festH - hges) / Math.max(1, vorb.length));
        vorb.forEach((r) => { r.h += mehr; });
        hges = gesamt(fh, summe + mehr * vorb.length);
        off = Math.max(0, (festH - hges) / 2);
      }
    }
    const bw = mitFoto ? Math.min(innen, Math.round(fh * fw / fh0)) : 0;
    if (mitFoto) fotoBox = { x: M, y: off + M + kopfH, b: innen, h: fh, rect: { x: M + Math.round((innen - bw) / 2), y: off + M + kopfH, b: bw, h: fh } };
    x0Z = M;
    yZ = off + M + kopfH + (mitFoto ? fh + SB.fotoAbstand : 0);
    plan.label = { x: M, y: off + labelY, px: 26, t: t("Steckbrief").toUpperCase() };
    plan.titel = { x: M, gr: tit.gr, zeilen: tit.zeilen.map((z, i) => ({ t: z, y: off + titelY0 + i * lh })) };
    plan.zeilenX = [M, W - M];
  } else {
    const Q = SB.quer;
    const spalteX = M, x1 = M + Q.spalte + Q.luecke;
    const fotoY = titelEnde + 24;
    const noetig = Math.max(festH, M + summe + M, mitFoto ? fotoY + SB.minFoto + M : 0);
    H = Math.ceil(noetig);
    if (H > festH) plan.erweitert = true;
    if (mitFoto) {
      const box = { x: spalteX, y: fotoY, b: Q.spalte, h: H - M - fotoY };
      const sc = Math.min(box.b / fw, box.h / fh0);
      const bw = Math.round(fw * sc), bh = Math.round(fh0 * sc);
      fotoBox = { ...box, rect: { x: box.x + Math.round((box.b - bw) / 2), y: box.y + Math.round((box.h - bh) / 2), b: bw, h: bh } };
    }
    x0Z = x1;
    yZ = M + (H - 2 * M - summe) / 2;
    plan.label = { x: spalteX, y: labelY, px: 26, t: t("Steckbrief").toUpperCase() };
    plan.titel = { x: spalteX, gr: tit.gr, zeilen: tit.zeilen.map((z, i) => ({ t: z, y: titelY0 + i * lh })) };
    plan.zeilenX = [x1, W - M];
  }
  plan.hoehe = H;
  plan.foto = fotoBox;
  plan.rahmenLinie = { x: SB.rahmen, y: SB.rahmen, b: W - 2 * SB.rahmen, h: H - 2 * SB.rahmen };
  plan.M = M;

  // ---- Zeilen setzen ----
  let y = yZ;
  const xr = plan.zeilenX[1];
  vorb.forEach((r) => {
    const mitte = y + r.h / 2;
    const nb = sbBreite(r.name, r.nameGr, 400);
    const z = { oben: y, h: r.h, mitte, name: { t: r.name, px: r.nameGr, x: x0Z, b: nb }, wert: { px: r.wert.px, zeilen: [] }, x0: x0Z, x1: xr };
    texte.push({ x: x0Z, y: mitte - r.nameGr * 0.5, b: nb, h: r.nameGr, t: r.name, art: "name" });
    const n = r.wert.zeilen.length, lhw = Math.round(r.wert.px * 1.25);
    r.wert.zeilen.forEach((tx, i) => {
      const zm = mitte + (i - (n - 1) / 2) * lhw;
      const b = sbBreite(tx, r.wert.px, 700);
      z.wert.zeilen.push({ t: tx, y: zm, b });
      texte.push({ x: xr - b, y: zm - r.wert.px * 0.5, b, h: r.wert.px, t: tx, art: "wert" });
    });
    plan.zeilen.push(z);
    y += r.h;
  });
  texte.push({ x: plan.label.x, y: plan.label.y - 0.73 * 26, b: sbBreite(plan.label.t, 26, 600) + 4 * (plan.label.t.length - 1), h: 26, t: plan.label.t, art: "label" });
  plan.titel.zeilen.forEach((z) => texte.push({ x: plan.titel.x, y: z.y - 0.8 * plan.titel.gr, b: sbBreite(z.t, plan.titel.gr, 700), h: plan.titel.gr, t: z.t, art: "titel" }));
  return plan;
}

async function steckbriefZeichnen(canvas, kante, daten, foto) {
  if (typeof schriftenLaden === "function") await schriftenLaden();
  const R = rahmenJetzt();
  const p = steckbriefPlan(daten, foto, ausgabeFuer(null).format);
  const W = p.breite, H = p.hoehe;
  const s = kante / Math.max(W, H);
  canvas.width = Math.max(1, Math.round(W * s));
  canvas.height = Math.max(1, Math.round(H * s));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error(t("Bild zu groß für diesen Browser"));
  ctx.setTransform(s, 0, 0, s, 0, 0);
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = R.farbe;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = R.akzent; ctx.lineWidth = 1.5;
  ctx.strokeRect(p.rahmenLinie.x, p.rahmenLinie.y, p.rahmenLinie.b, p.rahmenLinie.h);
  const F = R.S.farben;
  ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
  ctx.font = "600 " + p.label.px + "px " + SCHRIFT; ctx.fillStyle = ORANGE;
  if ("letterSpacing" in ctx) ctx.letterSpacing = "4px";
  ctx.fillText(p.label.t, p.label.x, p.label.y);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  ctx.font = "700 " + p.titel.gr + "px " + SCHRIFT; ctx.fillStyle = F.sorte;
  p.titel.zeilen.forEach((z) => ctx.fillText(z.t, p.titel.x, z.y));
  if (p.foto) {
    const b = p.foto.rect;
    ctx.fillStyle = R.fueller; ctx.fillRect(p.foto.x, p.foto.y, p.foto.b, p.foto.h);
    ctx.drawImage(foto, b.x, b.y, b.b, b.h);
    ctx.strokeStyle = R.akzent; ctx.lineWidth = 1;
    ctx.strokeRect(b.x - 0.5, b.y - 0.5, b.b + 1, b.h + 1);
    const lb = logoAktiv();
    if (lb) logoZeichnen(ctx, logoRechteck(b, R.logoEcke, lb), lb);
  }
  p.zeilen.forEach((z) => {
    ctx.textBaseline = "middle";
    ctx.strokeStyle = F.trenner; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(z.x0, z.oben); ctx.lineTo(z.x1, z.oben); ctx.stroke();
    ctx.textAlign = "left"; ctx.font = "400 " + z.name.px + "px " + SCHRIFT; ctx.fillStyle = F.datum;
    ctx.fillText(z.name.t, z.x0, z.mitte);
    ctx.textAlign = "right"; ctx.font = "700 " + z.wert.px + "px " + SCHRIFT; ctx.fillStyle = F.sorte;
    z.wert.zeilen.forEach((w) => ctx.fillText(w.t, z.x1, w.y));
  });
  wasserzeichenZeichnen(ctx, { x: 0, y: 0, b: W, h: H }, R.logoEcke);
  return p;
}
