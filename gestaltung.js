/* Grow-Tagebuch – gemeinsame Teile der Oberfläche (in allen Fassungen gleich).
   Gestaltung (Stil, Schriftgröße, Rahmen, Format, Leistenposition, Logo, Bildgröße), Auswahllisten, Drehen, fertiges Bild,
   Ansicht einpassen, ZIP.
   Diese Datei ist reines Browser-JavaScript und weiß nichts von Home Assistant oder vom Server. Die Einstellungen kommen von außen
   als ein Objekt (GESTALTUNG, siehe render.js); woher sie kommen und wohin sie gespeichert werden, sagt die Anbindung
   (gestaltungAnbindung, wird von app.js bzw. der Windows-/Android-Fassung gesetzt).
   Braucht aus der Hülle (app.js): el(), bildLaden(), meldung(), phasenVon(), BEREICHE/STANDARD_SORTE (render.js), inhalt. */
"use strict";

/* Anbindung an die Ablage der Einstellungen und der Fotos. Standard: nichts laden, Änderungen nur im Speicher behalten.
   laden() -> Objekt, speichern(teil) -> vollständiges Objekt, fotoUrl(datei) -> Adresse eines Original-Fotos. */
let gestaltungAnbindung = {
  laden: async () => ({}),
  speichern: async (teil) => ({ ...GESTALTUNG, ...teil }),
  fotoUrl: (datei) => "fotos/" + datei,
};

/* ---------- Gestaltung laden und anwenden ---------- */
const OBERFLAECHE_STILE = [["auto", "Automatisch", "Richtet sich nach Home Assistant, sonst nach dem Browser."],
  ["dunkel", "Dunkel", "Dunkler Hintergrund, Blau und Orange."], ["hell", "Hell", "Hellgrauer Hintergrund, dunkle Schrift."]];
const SCHRIFTGROESSEN = [["normal", "Normal", ""], ["gross", "Groß", ""], ["sehrgross", "Sehr groß", ""]];

async function gestaltungLaden() {
  try { GESTALTUNG = { ...GESTALTUNG, ...(await gestaltungAnbindung.laden()) }; } catch (e) { /* Standard bleibt */ }
  oberflaecheAnwenden();
}

/* Hell/Dunkel bei "Automatisch": Home Assistant merkt sich die Wahl im Browser (selectedTheme, gleiche Adresse wie das
   Add-on über Ingress); fehlt sie, gilt die Einstellung des Browsers bzw. Systems. */
function automatischDunkel() {
  try {
    const s = JSON.parse(localStorage.getItem("selectedTheme") || "null");
    if (s && typeof s.dark === "boolean") return s.dark;
  } catch (e) { /* nichts gespeichert */ }
  return !window.matchMedia || window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function oberflaecheAnwenden() {
  const h = document.documentElement;
  const stil = GESTALTUNG.stil === "hell" ? "hell" : GESTALTUNG.stil === "dunkel" ? "dunkel" : (automatischDunkel() ? "dunkel" : "hell");
  h.dataset.stil = stil;
  h.dataset.schrift = ["gross", "sehrgross"].includes(GESTALTUNG.schrift) ? GESTALTUNG.schrift : "normal";
  spracheSetzen(GESTALTUNG.sprache || navigator.language || "de");
}
if (window.matchMedia) window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", oberflaecheAnwenden);
window.addEventListener("storage", (ev) => { if (ev.key === "selectedTheme") oberflaecheAnwenden(); });

/* Inter (fest eingebaut) vor dem ersten Zeichnen laden, damit Messen und Zeichnen der Leiste dieselbe Schrift nutzen */
let schriftenBereit = null;
function schriftenLaden() {
  if (!schriftenBereit) {
    schriftenBereit = Promise.all(["300", "400", "500", "600", "700"].map((w) => document.fonts.load(w + " 20px Inter")))
      .catch(() => null);
  }
  return schriftenBereit;
}

async function gestaltungSpeichern(teil) {
  GESTALTUNG = { ...GESTALTUNG, ...(await gestaltungAnbindung.speichern(teil)) };
  oberflaecheAnwenden();
}

/* ---------- Auswahllisten ---------- */
/* Liste zum Ankreuzen: optionen = [[wert, titel, beschreibung]] */
function wahlListe(name, optionen, wert, beiWahl, opt) {
  opt = opt || {};
  return el("div", { class: "wahl-liste" + (opt.quer ? " quer" : ""), role: "radiogroup", "aria-label": t(opt.titel || name), "data-wahl": name },
    ...optionen.map(([k, titel, text]) => {
      const r = el("input", { type: "radio", name, value: k, checked: k === wert });
      r.addEventListener("change", () => { if (r.checked) beiWahl(k); });
      return el("label", { class: "wahl-punkt", "data-wert": k }, r,
        el("span", {}, el("strong", { text: t(titel) }), text ? el("span", { class: "hilfe", text: t(text) }) : null));
    }));
}
/* Bildgröße: Klein/Mittel/Groß mit Beschreibung */
function groessenWahl(name, wert, beiWahl) {
  return wahlListe(name, BILDGROESSEN.map(([k, n, px, text]) => [k, t(n) + " · " + px + " px", text]), wert, beiWahl,
    { titel: "Größe des Bildes" });
}
/* Format des Bildes: Original / 16:9 quer / 9:16 hoch (auch beim Speichern für ein einzelnes Bild) */
function formatWahl(name, wert, beiWahl) {
  return wahlListe(name, FORMATE.map(([k, n, text]) => [k, n, text]), wert, beiWahl, { titel: "Format des Bildes", quer: true });
}

/* ---------- Fotos und fertiges Bild ---------- */
/* Fotos eines Eintrags laden (Originale) */
async function originaleLaden(eintrag) {
  return Promise.all(eintrag.fotos.map((f) => bildLaden(gestaltungAnbindung.fotoUrl(f.datei)).catch(() => null)));
}
/* Fotos eines Eintrags laden, mit gespeicherter Drehung */
async function bilderFuer(eintrag) {
  const orig = await originaleLaden(eintrag);
  return orig.map((img, i) => drehBild(img, eintrag.fotos[i].drehung));
}

function jpgBlob(canvas) {
  return new Promise((ok, fehler) => canvas.toBlob(
    (b) => (b ? ok(b) : fehler(new Error(t("Bild konnte nicht erzeugt werden (zu groß für diesen Browser?)")))),
    "image/jpeg", JPG_QUALITAET));
}

/* Fertiges Bild (Rahmen, Fotos, Leiste, Logo) in der gewählten Größe als JPG; dieselbe Zeichnung wie die Ansicht.
   ausgabe (optional) = { format, leiste, logo_nr }: gilt nur für dieses Bild und geht vor der Einstellung. */
async function rahmenBildErzeugen(e, bilder, groesse, ausgabe) {
  if (ausgabe && Object.keys(ausgabe).length) e = { ...e, ausgabe: { ...(e.ausgabe || {}), ...ausgabe } };
  const phasen = phasenVon(e);
  const c = el("canvas");
  eintragMitRahmenZeichnen(c, e, bilder, phasen, groesseSkala(e, bilder, phasen, groesse));
  const blob = await jpgBlob(c);
  const masse = { breite: c.width, hoehe: c.height };
  c.width = c.height = 1;   // Speicher sofort freigeben
  return { blob, ...masse };
}
function masseText(b) {
  return b.breite + " × " + b.hoehe + " " + t("Pixel") + ", " + (b.blob.size / 1048576).toFixed(1).replace(".", SPRACHE === "en" ? "." : ",") + " MB";
}

/* Ansicht: Bild so groß wie möglich, aber ganz im Fenster (ohne Scrollen); auch nach Drehen/Größenänderung */
function ansichtEinpassen() {
  const c = document.getElementById("bild");
  if (!c) return;
  const oben = c.getBoundingClientRect().top + window.scrollY;
  c.style.maxHeight = Math.max(160, Math.floor(window.innerHeight - oben - 12)) + "px";
}
window.addEventListener("resize", ansichtEinpassen);

/* ---------- ZIP (alle Bilder eines Durchgangs bzw. von "Individuell") ----------
   ZIP ohne Kompression (JPG ist schon komprimiert), entsteht im Browser. */
const CRC_TABELLE = (() => {
  const tab = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; tab[n] = c >>> 0; }
  return tab;
})();
function crc32(daten) {
  let c = 0xffffffff;
  for (let i = 0; i < daten.length; i++) c = CRC_TABELLE[(c ^ daten[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
/* dateien: [{name, daten: Uint8Array}] -> Blob (application/zip) */
function zipErstellen(dateien) {
  const teile = [], verzeichnis = [];
  let pos = 0;
  const jetzt = new Date();
  const zeit = (jetzt.getHours() << 11) | (jetzt.getMinutes() << 5) | (jetzt.getSeconds() >> 1);
  const datum = ((jetzt.getFullYear() - 1980) << 9) | ((jetzt.getMonth() + 1) << 5) | jetzt.getDate();
  for (const d of dateien) {
    const name = new TextEncoder().encode(d.name);
    const crc = crc32(d.daten);
    const kopf = new DataView(new ArrayBuffer(30));
    kopf.setUint32(0, 0x04034b50, true); kopf.setUint16(4, 20, true); kopf.setUint16(6, 0x0800, true);
    kopf.setUint16(8, 0, true); kopf.setUint16(10, zeit, true); kopf.setUint16(12, datum, true);
    kopf.setUint32(14, crc, true); kopf.setUint32(18, d.daten.length, true); kopf.setUint32(22, d.daten.length, true);
    kopf.setUint16(26, name.length, true); kopf.setUint16(28, 0, true);
    teile.push(kopf, name, d.daten);
    const z = new DataView(new ArrayBuffer(46));
    z.setUint32(0, 0x02014b50, true); z.setUint16(4, 20, true); z.setUint16(6, 20, true); z.setUint16(8, 0x0800, true);
    z.setUint16(10, 0, true); z.setUint16(12, zeit, true); z.setUint16(14, datum, true); z.setUint32(16, crc, true);
    z.setUint32(20, d.daten.length, true); z.setUint32(24, d.daten.length, true); z.setUint16(28, name.length, true);
    z.setUint32(42, pos, true);
    verzeichnis.push(z, name);
    pos += 30 + name.length + d.daten.length;
  }
  const vLaenge = verzeichnis.reduce((s, x) => s + x.byteLength, 0);
  const ende = new DataView(new ArrayBuffer(22));
  ende.setUint32(0, 0x06054b50, true); ende.setUint16(8, dateien.length, true); ende.setUint16(10, dateien.length, true);
  ende.setUint32(12, vLaenge, true); ende.setUint32(16, pos, true);
  return new Blob([...teile, ...verzeichnis, ende], { type: "application/zip" });
}

function herunterladen(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = el("a", { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

/* Alle Einträge der Liste neu zeichnen (eingestellte Bildgröße) und als ZIP herunterladen.
   Namen: 001_grow_….jpg, Nummer nach Datum aufsteigend. status(text) zeigt den Fortschritt. */
async function zipHerunterladen(liste, zipName, status) {
  const sortiert = [...liste].sort((a, b) => (a.zeit < b.zeit ? -1 : a.zeit > b.zeit ? 1 : a.id - b.id));
  const stellen = Math.max(3, String(sortiert.length).length);
  const dateien = [];
  for (let i = 0; i < sortiert.length; i++) {
    const e = sortiert[i];
    status(t("Bild") + " " + (i + 1) + " " + t("von") + " " + sortiert.length + " …");
    const bilder = await bilderFuer(e);
    const b = await rahmenBildErzeugen(e, bilder, GESTALTUNG.bildgroesse);
    dateien.push({ name: String(i + 1).padStart(stellen, "0") + "_" + bildDateiname(e), daten: new Uint8Array(await b.blob.arrayBuffer()) });
  }
  const zip = zipErstellen(dateien);
  herunterladen(zip, zipName);
  return { anzahl: dateien.length, groesse: zip.size };
}

/* ---------- Seite "Gestaltung" ---------- */
/* Beispielbild für die Vorschau (drei Fotos: hoch, quer, quadratisch; nur gezeichnet, keine echten Fotos) */
function beispielFotos() {
  const male = (w, h, a, b) => {
    const c = el("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, a); g.addColorStop(1, b);
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = "rgba(255,255,255,0.35)"; x.beginPath(); x.arc(w * 0.7, h * 0.3, Math.min(w, h) * 0.15, 0, Math.PI * 2); x.fill();
    return c;
  };
  return [male(600, 800, "#1A3CFF", "#FF8A1A"), male(960, 540, "#2b2c30", "#5c78ff"), male(700, 700, "#FF8A1A", "#0a1c6b")];
}

/* ---------- Wasserzeichen: Einstellungen (seit 1.9) ---------- */
const WZ_ART = [["logo", "Logo", ""], ["text", "Text", ""]];
const WZ_POSITION = [["ecke", "Klein in der Ecke", "Gegenüber vom Logo, damit sich beide nicht stören."],
  ["mitte", "Mittig", ""], ["schraeg", "Schräg über das ganze Bild", ""]];
const WZ_STAERKEN = [["zart", "Zart", ""], ["mittel", "Mittel", ""], ["deutlich", "Deutlich", ""]];
const WZ_VORGABEN = [
  ["Dezent in der Ecke", "Für Bilder im Forum oder Chat: zeigt, von wem das Bild ist, und stört kaum.", { wz: "an", wz_pos: "ecke", wz_staerke: "zart" }],
  ["Mittig, gut sichtbar", "Wenn das Bild gleich als deins erkannt werden soll.", { wz: "an", wz_pos: "mitte", wz_staerke: "mittel" }],
  ["Schräg über alles", "Schützt am besten vor dem Weiterverwenden. Das Foto wird dafür deutlich überdeckt.", { wz: "an", wz_pos: "schraeg", wz_staerke: "deutlich" }],
];
function wasserzeichenWahl(G, setzen) {
  const hatLogo = !!logoFuerWasserzeichen();
  const text = el("input", { type: "text", id: "wz-text", maxlength: "40", value: G.wz_text || "", placeholder: t("z. B. © Dein Name"),
    "aria-label": t("Text des Wasserzeichens") });
  text.addEventListener("change", () => setzen({ wz_text: text.value }));
  const fehlt = G.wz === "an" && (G.wz_art === "text" || !hatLogo) && !String(G.wz_text || "").trim();
  return el("div", { class: "wz-wahl" },
    el("div", { class: "feldname", text: "Fertige Vorgaben" }),
    el("div", { class: "wahl-liste", "data-wahl": "wz-vorgabe" },
      ...WZ_VORGABEN.map(([titel, erklaer, teil], i) => el("button", { type: "button", class: "knopf wahl", "data-vorgabe": String(i),
        onclick: () => setzen(teil) }, el("strong", { text: t(titel) }), el("span", { class: "hilfe", text: t(erklaer) })))),
    el("div", { class: "feldname", text: "Wasserzeichen" }),
    wahlListe("wz", [["aus", "Aus", ""], ["an", "An", ""]], G.wz, (k) => setzen({ wz: k }), { quer: true, titel: "Wasserzeichen" }),
    el("div", { class: "feldname", text: "Art" }),
    wahlListe("wz_art", WZ_ART.map(([k, n]) => [k, n, k === "logo" && !hatLogo ? "Noch kein Logo hinterlegt." : ""]), G.wz_art,
      (k) => setzen({ wz_art: k }), { quer: true, titel: "Art" }),
    el("div", { class: "feld" }, el("label", { for: "wz-text", text: "Text des Wasserzeichens" }), text,
      fehlt ? el("p", { class: "hilfe fehler", id: "wz-text-hinweis", text: "Bitte einen Text eintragen, sonst ist nichts zu sehen." }) : null),
    el("div", { class: "feldname", text: "Position" }),
    wahlListe("wz_pos", WZ_POSITION, G.wz_pos, (k) => setzen({ wz_pos: k }), { titel: "Position" }),
    el("div", { class: "feldname", text: "Stärke" }),
    wahlListe("wz_staerke", WZ_STAERKEN, G.wz_staerke, (k) => setzen({ wz_staerke: k }), { quer: true, titel: "Stärke" }));
}

/* Seite "Gestaltung" (unter Einstellungen) */
function gestaltungSeite() {
  inhalt.replaceChildren(
    el("h1", { text: "Gestaltung" }),
    // Rückweg nur, wenn es eine eigene Einstellungsseite gibt (Add-on); in Fassungen ohne eigene Einstellungsseite ist "Gestaltung" die Einstellungsseite
    typeof einstellungenSeite === "function"
      ? el("p", {}, el("a", { class: "knopf leise", href: "#/einstellungen", text: "◀ Zurück zu den Einstellungen" })) : null,
    gestaltungAbschnitt());
}

/* Abschnitt mit allen Einstellungen der Gestaltung; alles wird sofort gespeichert */
function gestaltungAbschnitt() {
  const fotos = beispielFotos();
  const vorschau = el("canvas", { id: "gestaltung-vorschau", class: "gestaltung-vorschau" });
  const beispiel = {
    art: "collage", anordnung: "auto", format: "4:5", fotos: fotos.map(() => ({})), titel: t("Beispiel"),
    zeit: new Date().toISOString().slice(0, 19), bereich: BEREICHE.length ? BEREICHE[0].schluessel : "individuell",
    bereich_name: t("Beispiel"), sorte: STANDARD_SORTE || "Sorte", text: "", groesse: "",
    werte: [{ label: "Temperatur", wert: "24,5", einheit: "°C" }, { label: "Luftfeuchte", wert: "55", einheit: "%" }],
  };
  const zeichnen = () => eintragZeichnen(vorschau, beispiel, fotos, []);
  const box = el("div", { class: "gestaltung" });

  async function setzen(teil) {
    try { await gestaltungSpeichern(teil); zeichnen(); aufbauen(); }
    catch (e) { meldung(e.message, true); aufbauen(); }
  }
  function abschnitt(titel, hilfe, inhalt) {
    return el("div", { class: "glas feld" }, el("h2", { text: t(titel) }), hilfe ? el("p", { class: "hilfe", text: t(hilfe) }) : null, inhalt);
  }
  function farbWahl() {
    const G = GESTALTUNG;
    const fest = RAHMEN_FARBEN.some((f) => f[0] === G.farbe);
    const eigene = el("input", { type: "color", id: "farbe-eigen", value: G.farbe, "aria-label": t("Eigene Farbe") });
    eigene.addEventListener("change", () => setzen({ farbe: eigene.value }));
    return el("div", { class: "farbfelder", role: "radiogroup", "aria-label": t("Rahmenfarbe") },
      ...RAHMEN_FARBEN.map(([hex, name]) => el("button", { type: "button", class: "farbfeld" + (G.farbe === hex ? " an" : ""),
        "data-farbe": hex, title: t(name), "aria-pressed": String(G.farbe === hex), onclick: () => setzen({ farbe: hex }) },
        el("span", { class: "farbmuster", style: "background:" + hex }), el("span", { text: t(name) }))),
      el("label", { class: "farbfeld eigen" + (fest ? "" : " an") }, eigene, el("span", { text: t("Eigene Farbe") })));
  }
  function aufbauen() {
    const G = GESTALTUNG;
    box.replaceChildren(
      el("div", { class: "gestaltung-raster" },
        el("div", {},
          abschnitt("Stil der Oberfläche", "", wahlListe("stil", OBERFLAECHE_STILE, G.stil, (k) => setzen({ stil: k }))),
          abschnitt("Schriftgröße", "Gilt für die Bedienung. Die fertigen Bilder bleiben gleich.",
            wahlListe("schrift", SCHRIFTGROESSEN, G.schrift, (k) => setzen({ schrift: k }), { quer: true })),
          abschnitt("Rahmen", "",
            wahlListe("rahmen", Object.entries(RAHMEN_STILE).map(([k, s]) => [k, s.name, s.beschreibung]), G.rahmen,
              // neuer Stil: passende Standardfarbe dazu (lässt sich danach ändern)
              (k) => setzen({ rahmen: k, farbe: RAHMEN_STILE[k].farbe }))),
          // Schwarz-Gold hat feste Farben, kein Lückenfüller und das Logo fest rechts in der Leiste: diese Auswahl entfällt dort
          G.rahmen === "schwarzgold" ? null : abschnitt("Rahmenfarbe", "Sechs feste Farben oder eine eigene. Grüntöne sind nicht möglich.", farbWahl()),
          abschnitt("Rahmenbreite", "", wahlListe("breite", BREITEN, G.breite, (k) => setzen({ breite: k }), { quer: true })),
          G.rahmen === "schwarzgold" ? null : abschnitt("Lückenfüller", "Füllt die Fläche, die bei Collagen neben den Fotos frei bleibt.",
            wahlListe("fueller", FUELLER, G.fueller, (k) => setzen({ fueller: k }), { quer: true })),
          abschnitt("Format des Bildes", "Original ist so hoch, wie es die Fotos ergeben. 16:9 und 9:16 haben eine feste Form; die Fotos werden nie beschnitten, freie Fläche füllt der Rahmen. Beim Speichern lässt sich das Format für ein einzelnes Bild ändern.",
            formatWahl("format", G.format, (k) => setzen({ format: k }))),
          abschnitt("Position der Leiste", "Wo Sorte, Datum, Phase und Werte stehen. Links und rechts stehen sie als Spalte untereinander.",
            wahlListe("leiste", LEISTEN_ORTE, G.leiste, (k) => setzen({ leiste: k }), { quer: true, titel: "Position der Leiste" })),
          abschnitt("Logo", "Welches Logo auf den Bildern erscheint." + (typeof EINSTELLUNGEN !== "undefined" ? " Die Logos werden in den Einstellungen hochgeladen." : ""),
            wahlListe("logo_nr", LOGO_WAHL.map(([k, n]) => [k, n, k !== "aus" && !logoDa(Number(k)) ? "Noch kein Logo hinterlegt." : ""]),
              G.logo_nr, (k) => setzen({ logo_nr: k }), { quer: true, titel: "Logo" })),
          G.rahmen === "schwarzgold" ? null : abschnitt("Logo-Ecke", "In welcher Ecke des Fotoblocks das Logo steht. Bei Schwarz-Gold steht es fest in der Leiste.",
            wahlListe("logo", LOGO_ECKEN, G.logo, (k) => setzen({ logo: k }), { quer: true, titel: "Logo-Ecke" })),
          abschnitt("Wasserzeichen", "Ein zartes Logo oder ein Text über dem Foto. Gilt für gespeicherte Bilder, Vorher/Nachher, Steckbrief und Zeitraffer.",
            wasserzeichenWahl(G, setzen)),
          abschnitt("Größe der fertigen Bilder",
            "Gemessen an der langen Seite. Rahmen, Leiste, Schrift und Logo wachsen mit. Gespeichert wird als JPG; die Original-Fotos bleiben unverändert. Beim Speichern lässt sich die Größe für ein einzelnes Bild noch ändern.",
            groessenWahl("bildgroesse", G.bildgroesse, (k) => setzen({ bildgroesse: k })))),
        el("div", { class: "gestaltung-seite" },
          el("div", { class: "feldname", text: t("Vorschau") }), vorschau,
          el("p", { class: "hilfe", text: t("Alles wird sofort gespeichert und gilt für alle Einträge.") }))));
  }
  aufbauen();
  zeichnen();
  return box;
}
