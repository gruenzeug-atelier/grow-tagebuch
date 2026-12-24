/* Grow-Tagebuch 2.0.3 – Zusatzfunktionen (Windows, Android und Browser: überall dieselbe Datei).
   Zeitraffer-Film, Vorher/Nachher, "Alle Bilder als ZIP", Hilfetexte "?". Der Steckbrief steht in app.js.
   Braucht aus app.js: DB, el(), meldung(), jetztIso(), phasenVon(eintrag),
   aus gestaltung.js: bilderFuer(), jpgBlob(), rahmenBildErzeugen(), zipErstellen(), groessenWahl(), wahlListe(), schriftenLaden().
   Gespeichert wird nur über window.growApi.dateiSpeichern(name, bytes, typ) -> { abgebrochen, pfad }. */
"use strict";

/* ---------- Englisch für die neuen Texte (Deutsch ist die Grundsprache, siehe texte.js) ---------- */
const EN_NEU = {
  "Hilfe": "Help", "Zeitraffer-Film": "Time-lapse film", "Vorher/Nachher": "Before/after", "Alle Bilder als ZIP": "All pictures as ZIP",
  "Film erzeugen": "Create film", "Tempo": "Speed", "Größe": "Size", "Langsam": "Slow", "Mittel": "Medium", "Schnell": "Fast", "Groß": "Large",
  "Jedes Bild 1,2 Sekunden. Zum genauen Hinsehen.": "Each picture 1.2 seconds. For a close look.",
  "Jedes Bild 0,6 Sekunden. Für die meisten Filme.": "Each picture 0.6 seconds. Fits most films.",
  "Jedes Bild 0,25 Sekunden. Zeigt das Wachstum als Ganzes.": "Each picture 0.25 seconds. Shows the growth as a whole.",
  "Für Handy und Messenger. Kleine Datei.": "For phones and messengers. Small file.",
  "Gut für Bildschirm und Forum.": "Good for screens and forums.", "Full HD. Die größte Filmgröße.": "Full HD. The largest film size.",
  "Jeder Eintrag ist ein Bild im Film, Tage ohne Eintrag werden übersprungen. Datum und Tag stehen unter dem Bild.":
    "Every entry is one picture in the film; days without an entry are skipped. Date and day are shown below the picture.",
  "So wird's gut": "How to get a good film",
  "Zum Zeigen: Tempo schnell, Größe klein. Kurze Filme schaut man eher zu Ende, und sie lassen sich leichter hochladen.":
    "For showing around: speed fast, size small. People are more likely to watch short films to the end, and they are easier to upload.",
  "Immer vom selben Platz und aus demselben Abstand fotografieren, dann wackelt nichts.":
    "Always take photos from the same spot and the same distance, then nothing jumps.",
  "Nimmt das Forum keine Filme an: bei einem Videodienst hochladen und den Link posten.":
    "If the forum does not accept films: upload to a video service and post the link.",
  "Der Film entsteht in Echtzeit. Die App so lange offen lassen.": "The film is created in real time. Keep the app open until it is done.",
  "Das wird groß. Schnelleres Tempo oder „Klein“ hilft.": "This will be big. A faster speed or “Small” helps.",
  "Gespeichert. Liegt in der Galerie, Album Grow-Tagebuch.": "Saved. It is in the gallery, album Grow-Tagebuch.",
  "Gespeichert. Liegt unter Downloads, Ordner Grow-Tagebuch.": "Saved. It is under Downloads, folder Grow-Tagebuch.",
  "Heruntergeladen. Liegt im Download-Ordner.": "Downloaded. It is in your download folder.",
  "Geheim gespeichert, nur hier in der App.": "Saved secretly, only here in the app.",
  "Sicherung": "Backup", "Sicherung speichern": "Save backup", "Sicherung einlesen": "Restore backup",
  "Jetzt sichern": "Back up now", "Später": "Later", "Noch nie gesichert.": "Never backed up.", "Noch nie gesichert": "Never backed up",
  "Sicherung läuft …": "Backup running …", "Sicherung fehlgeschlagen": "Backup failed", "Einlesen fehlgeschlagen": "Restore failed",
  "Sicherung eingelesen. Seite wird neu geladen.": "Backup restored. Reloading.",
  "Alle Einträge auf diesem Gerät werden durch die Sicherung ersetzt. Fortfahren?": "All entries on this device will be replaced by the backup. Continue?",
  "Wichtig: Sichern musst du selbst, Google macht das hier nicht. Handy kaputt oder App gelöscht heißt sonst: alles weg.":
    "Important: you have to back up yourself, Google does not do it here. Otherwise a broken phone or a deleted app means everything is gone.",
  "Ab und zu „Sicherung speichern“ tippen und die Datei auf den PC kopieren. Auf dem Handy allein nützt sie nichts, wenn das Handy weg ist.":
    "Tap “Save backup” now and then and copy the file to your PC. On the phone alone it is useless if the phone is gone.",
  "In der Sicherung sind auch deine geheimen Einträge.": "The backup also contains your secret entries.",
  "Das ist keine Sicherung aus diesem Programm.": "This is not a backup from this program.",
  "Die Sicherung ist beschädigt. Es wurde nichts verändert.": "The backup is damaged. Nothing was changed.",
  "Die Daten lassen sich nicht austauschen.": "The data cannot be replaced.",
  "In der Datei fehlt tagebuch.json.": "The file has no tagebuch.json.", "tagebuch.json ist nicht lesbar.": "tagebuch.json cannot be read.",
  "Bild konnte nicht erzeugt werden.": "The picture could not be created.",
  "Das Bild so hoch, wie es die Fotos ergeben.": "As tall as the photos make it.", "16:9 quer": "16:9 landscape", "Breites Bild für Bildschirm und Fernseher.": "Wide picture for screens and TVs.",
  "9:16 hoch": "9:16 portrait", "Hohes Bild für das Handy und Messenger.": "Tall picture for phones and messengers.", "Position der Leiste": "Caption position",
  "Unten": "Bottom", "Oben": "Top", "Links": "Left", "Rechts": "Right", "Aus": "Off",
  "Foto mit Kamera aufnehmen": "Take photo with camera", "Aus Galerie wählen": "Choose from gallery", "1 bis 4 Fotos": "1 to 4 photos",
  "3. Temperatur, Luftfeuchte & Notiz": "3. Temperature, humidity & note",
  "+ Neu": "+ New",
  "◀ Zurück zur Übersicht": "◀ Back to overview", "Format (nur für dieses Bild)": "Format (this picture only)",
  "Logos (Logo 1 und Logo 2)": "Logos (logo 1 and logo 2)", "Bereiche & Texte": "Areas & texts", "Standard-Sorte": "Default strain",
  "Speicher dieses Browsers. Die Daten bleiben nur auf diesem Gerät. Bitte regelmäßig eine Sicherung machen.":
    "Storage of this browser. The data stays on this device only. Please make a backup regularly.",
  "Fotos, die du hier mit der Kamera machst, tauchen nicht in der Galerie auf. Das Original gibt es nur hier in der App.":
    "Photos you take here with the camera do not appear in the gallery. The original exists only here in the app.",
  "Eintrag gespeichert, aber das Bild ist nicht in der Galerie": "Entry saved, but the picture is not in the gallery",
  "Ohne die Speicher-Berechtigung kann nichts in der Galerie gespeichert werden.": "Without the storage permission nothing can be saved to the gallery.",
  "In Galerie speichern": "Save to gallery", "Geheim speichern": "Save secretly", "Bild speichern": "Save picture", "Bild herunterladen": "Download picture",
  "In Galerie speichern: Das fertige Bild liegt sofort in deiner Galerie, Album Grow-Tagebuch. Von da kannst du es im Forum posten.":
    "Save to gallery: the finished picture is in your gallery right away, album Grow-Tagebuch. From there you can post it in the forum.",
  "Geheim speichern: Bleibt nur hier in der App. In der Galerie taucht nichts auf.": "Save secretly: stays only here in the app. Nothing shows up in the gallery.",
  "Dieses Gerät kann keine Filme erzeugen.": "This device cannot create films.",
  "Abgebrochen": "Cancelled", "Film fertig": "Film ready", "Film fehlgeschlagen": "Film failed", "Film speichern": "Save film",
  "ZIP speichern": "Save ZIP", "ZIP erstellt": "ZIP created", "ZIP fehlgeschlagen": "ZIP failed", "Bildgröße": "Picture size",
  "Nicht gespeichert": "Not saved", "Gespeichert": "Saved", "Speichern fehlgeschlagen": "Saving failed",
  "Vorher": "Before", "Nachher": "After", "Anordnung": "Layout", "Nebeneinander": "Side by side", "Untereinander": "Stacked",
  "Als Bild speichern": "Save as picture", "Speichere …": "Saving …", "Schließen": "Close", "Tag": "Day", "Collage": "Collage",
  "Bild": "Picture", "von": "of", "Bilder": "pictures",
  "Zwei Einträge nebeneinander oder untereinander, darunter „Tag X → Tag Y“. Gespeichert wird wie ein normales Bild.":
    "Two entries side by side or stacked, with “Day X → Day Y” below. It is saved like a normal picture.",
};
for (const [k, v] of Object.entries(EN_NEU)) if (!(k in EN)) EN[k] = v;   // vorhandene Übersetzungen bleiben

/* ---------- Kleine Helfer ---------- */
function tagDiff(a, b) {
  const [j1, m1, t1] = a.split("-").map(Number), [j2, m2, t2] = b.split("-").map(Number);
  return Math.round((Date.UTC(j2, m2 - 1, t2) - Date.UTC(j1, m1 - 1, t1)) / 86400000);
}
function datumKurz(d) { const [j, m, tg] = d.split("-"); return tg + "." + m + "." + j; }
function sortiertNachZeit(liste) {
  return [...liste].sort((a, b) => (a.zeit < b.zeit ? -1 : a.zeit > b.zeit ? 1 : a.id - b.id));
}
/* Grow-Tag 1 = erster Tag: frühester Eintrag oder Beginn der ersten Phase, was früher ist */
function wachstumsStart(liste, phasen) {
  let start = liste.map((e) => e.zeit.slice(0, 10)).sort()[0];
  for (const p of phasen || []) if (p.start && (!start || p.start < start)) start = p.start;
  return start;
}
function growTag(e, start) { return tagDiff(start, e.zeit.slice(0, 10)) + 1; }
function eintragText(e, start) {
  return datumKurz(e.zeit.slice(0, 10)) + " · " + t("Tag") + " " + growTag(e, start) + (e.art === "collage" ? " · " + t("Collage") : "");
}
function megaByte(bytes) { return (bytes / 1048576).toFixed(1).replace(".", SPRACHE === "en" ? "." : ",") + " MB"; }
const warte = (ms) => new Promise((ok) => setTimeout(ok, ms));
/* Fertige Datei an die jeweilige Fassung übergeben (Speichern-Fenster, Galerie/Downloads oder Herunterladen) */
async function dateiAbgeben(name, blob) {
  return window.growApi.dateiSpeichern(name, new Uint8Array(await blob.arrayBuffer()), blob.type);
}

/* Wo die gespeicherte Datei liegt: Android und Browser sagen es selbst, Windows liefert den ganzen Pfad */
function ortText(r, name) {
  return window.growApi.ortText ? window.growApi.ortText(r, name) : t("Gespeichert") + ": " + (r.pfad || name);
}

/* ---------- Bild in voller Größe (Klick auf das Bild in der Ansicht) ---------- */
/* Schließen: Klick, Esc oder Zurück-Taste (Browser über den Verlauf, Android fragt window.vollbildSchliessen) */
let vollbildOffen = null, vollbildGeht = false;
function vollbildWeg() {
  if (vollbildOffen) vollbildOffen.remove();
  vollbildOffen = null;
  vollbildGeht = false;
}
window.vollbildSchliessen = () => {
  if (!vollbildOffen) return false;
  if (!vollbildGeht) { vollbildGeht = true; history.back(); }
  return true;
};
window.addEventListener("popstate", vollbildWeg);
window.addEventListener("hashchange", vollbildWeg);
document.addEventListener("keydown", (ev) => {
  if (!vollbildOffen) return;
  if (["Escape", "Backspace", "BrowserBack"].includes(ev.key) || (ev.altKey && ev.key === "ArrowLeft")) {
    ev.preventDefault();
    window.vollbildSchliessen();
  }
});
function vollbildZeigen(zeichnen) {
  if (vollbildOffen) return;
  const bild = zeichnen();
  bild.style.cssText = "width:" + bild.width + "px;height:auto;max-width:none;max-height:none";
  vollbildOffen = el("div", { class: "vollbild", id: "vollbild", onclick: () => window.vollbildSchliessen() }, bild);
  document.body.append(vollbildOffen);
  history.pushState({ vollbild: true }, "");
}
/* extras.js wird vor app.js geladen: beim Laden nichts aus app.js (el) benutzen */
const EXTRAS_STIL = document.createElement("style");
EXTRAS_STIL.textContent =
  ".vollbild{position:fixed;inset:0;z-index:1000;overflow:auto;display:flex;background:#000;cursor:zoom-out}" +
  ".vollbild canvas{margin:auto;flex:none}" +
  ".sicherung-hinweis{display:flex;flex-wrap:wrap;gap:.6rem;align-items:center;margin-bottom:1rem}" +
  ".sicherung-hinweis span{flex:1 1 100%}";
document.head.append(EXTRAS_STIL);

/* ---------- Sicherung und Erinnerung (nur Android und Browser; Windows hat kein growApi.sicherungSpeichern) ---------- */
function letzteSicherungText() {
  const l = DB.letzteSicherung;
  return l ? (SPRACHE === "en" ? "Last backup: " : "Letzte Sicherung: ") + datumKurz(l.slice(0, 10)) : t("Noch nie gesichert");
}

/* Die Zeit der Sicherung steht in der Datei; in den Daten hier erst, wenn das Speichern geklappt hat */
async function sichern(knopf) {
  knopf.disabled = true;
  meldung("Sicherung läuft …");
  try {
    await dbSpeichern();
    const zeit = jetztIso();
    const r = await window.growApi.sicherungSpeichern(zeit);
    if (!r.abgebrochen) {
      DB.letzteSicherung = zeit;
      await dbSpeichern();
      meldung(ortText(r, "sicherung.zip"));
    }
    return !r.abgebrochen;
  } catch (err) {
    meldung(t("Sicherung fehlgeschlagen") + ": " + t(err.message), true);
    return false;
  } finally {
    knopf.disabled = false;
  }
}

async function sicherungZurueck(knopf, datei) {
  const frage = t("Alle Einträge auf diesem Gerät werden durch die Sicherung ersetzt. Fortfahren?");
  if (DB.eintraege.length && !confirm(frage)) return;
  knopf.disabled = true;
  try {
    const r = await window.growApi.sicherungEinlesen(datei);
    if (!r.abgebrochen) {
      meldung("Sicherung eingelesen. Seite wird neu geladen.");
      setTimeout(() => location.reload(), 1200);
      return;
    }
  } catch (err) {
    meldung(t("Einlesen fehlgeschlagen") + ": " + t(err.message), true);
  }
  knopf.disabled = false;
}

function sicherungAbschnitt(hinweis) {
  const handy = !!window.growApi.nurHandy;
  const stand = el("p", { class: "hilfe", id: "letzte-sicherung", text: letzteSicherungText() });
  const speichern = el("button", { type: "button", class: "knopf haupt", id: "sicherung-speichern", text: "Sicherung speichern",
    onclick: async () => { if (await sichern(speichern)) stand.textContent = letzteSicherungText(); } });
  const datei = el("input", { type: "file", accept: ".zip,application/zip", hidden: true, id: "sicherung-datei" });
  const einlesen = el("button", { type: "button", class: "knopf", id: "sicherung-einlesen", text: "Sicherung einlesen",
    onclick: () => (handy ? sicherungZurueck(einlesen) : datei.click()) });
  datei.addEventListener("change", async () => {
    const f = datei.files && datei.files[0];
    if (f) await sicherungZurueck(einlesen, f);
    datei.value = "";
  });
  return el("div", { class: "glas feld" },
    el("h2", { text: "Sicherung" }),
    hinweis ? el("p", { class: "hilfe", text: hinweis }) : null,
    handy ? ["Wichtig: Sichern musst du selbst, Google macht das hier nicht. Handy kaputt oder App gelöscht heißt sonst: alles weg.",
      "Ab und zu „Sicherung speichern“ tippen und die Datei auf den PC kopieren. Auf dem Handy allein nützt sie nichts, wenn das Handy weg ist.",
      "In der Sicherung sind auch deine geheimen Einträge."].map((text) => el("p", { class: "hilfe", text })) : null,
    el("div", { class: "reihe feld" }, speichern),
    el("div", { class: "reihe feld" }, datei, einlesen),
    stand);
}

/* Hinweis oben in der Übersicht: ab 5 Einträgen, nie gesichert oder 30 Tage alt und seitdem etwas neu oder geändert */
function sicherungHinweis() {
  if (!window.growApi.sicherungSpeichern || DB.eintraege.length < 5) return [];
  if (Number(localStorage.getItem("gt_sicherung_spaeter") || 0) > Date.now()) return [];
  const l = DB.letzteSicherung;
  let text = t("Noch nie gesichert.");
  if (l) {
    const tage = tagDiff(l.slice(0, 10), jetztIso().slice(0, 10));
    if (tage < 30 || !DB.eintraege.some((e) => e.geaendert > l)) return [];
    text = SPRACHE === "en" ? "Your last backup was " + tage + " days ago." : "Letzte Sicherung ist " + tage + " Tage her.";
  }
  const kasten = el("div", { class: "glas sicherung-hinweis", id: "sicherung-hinweis" }, el("span", { text }));
  const jetzt = el("button", { type: "button", class: "knopf haupt", text: "Jetzt sichern",
    onclick: async () => { if (await sichern(jetzt)) kasten.remove(); } });
  kasten.append(jetzt, el("button", { type: "button", class: "knopf leise", text: "Später",
    onclick: () => { localStorage.setItem("gt_sicherung_spaeter", String(Date.now() + 7 * 86400000)); kasten.remove(); } }));
  return [kasten];
}

/* ---------- Dialoge ---------- */
/* Schließt alle Dialoge (auch beim Seitenwechsel: ein laufender Film wird dann abgebrochen) */
function dialogeSchliessen() {
  document.querySelectorAll(".dialog-grund").forEach((d) => (d.schliessen ? d.schliessen() : d.remove()));
}
window.addEventListener("hashchange", dialogeSchliessen);

function dialogOeffnen(titel, kinder, beimSchliessen) {
  dialogeSchliessen();
  const grund = el("div", { class: "dialog-grund" });
  const box = el("div", { class: "glas dialog extras-dialog" }, el("h2", { text: titel }), ...kinder);
  grund.append(box);
  const taste = (ev) => { if (ev.key === "Escape") schliessen(); };
  const schliessen = () => { document.removeEventListener("keydown", taste); grund.remove(); if (beimSchliessen) beimSchliessen(); };
  grund.schliessen = schliessen;
  document.addEventListener("keydown", taste);
  document.body.append(grund);
  return { grund, box, schliessen };
}

function dateiNameTeil(vorn, name) {
  return (vorn + "-" + (dateiTeil(name) || "bereich")).slice(0, 40).replace(/-+$/, "");
}
function bildNameNeu(vorn, name) {
  const j = jetztIso();
  return "grow_" + j.slice(0, 10) + "_" + j.slice(11, 16).replace(":", "") + "_" + dateiNameTeil(vorn, name) + ".jpg";
}
function groesseVorgabe() { return ["klein", "mittel", "gross"].includes(GESTALTUNG.bildgroesse) ? GESTALTUNG.bildgroesse : "mittel"; }

/* ---------- Knöpfe in der Übersicht ---------- */
/* wahl: Nummer eines Durchgangs, "individuell" oder "alle" (wie die Auswahl in der Übersicht, ohne den Filter "Art") */
function auswahlFuer(wahl) {
  if (wahl === "individuell") return { liste: DB.eintraege.filter((e) => e.bereich === "individuell"), name: "Individuell", phasen: [] };
  const d = DB.durchgaenge.find((x) => x.id === wahl);
  if (!d) return { liste: DB.eintraege.slice(), name: "Alle", phasen: [] };
  return { liste: DB.eintraege.filter((e) => e.bereich !== "individuell" && e.durchgang_id === d.id), name: d.name, phasen: d.phasen || [] };
}

function extrasKnoepfe(wahl) {
  const { liste, name, phasen } = auswahlFuer(wahl);
  const teil = dateiTeil(name) || "durchgang";
  return el("div", { class: "extras-knoepfe" },
    zipKnopf(liste, "grow_" + teil + ".zip"),
    el("div", { class: "reihe extras-reihe" },
      el("button", { type: "button", class: "knopf", id: "zeitraffer-knopf", text: "Zeitraffer-Film", disabled: liste.length < 2,
        onclick: () => zeitrafferDialog(liste, phasen, teil) }),
      el("button", { type: "button", class: "knopf", id: "vn-knopf", text: "Vorher/Nachher", disabled: !liste.length,
        onclick: () => vorherNachherDialog(liste, phasen, name) })));
}

/* ---------- Alle Bilder als ZIP ---------- */
/* Jeder Eintrag wird neu gezeichnet (eingestellte Bildgröße). Namen: 001_grow_….jpg, Nummer nach Datum aufsteigend. */
async function zipBauen(liste, status) {
  await schriftenLaden();
  const sortiert = sortiertNachZeit(liste);
  const stellen = Math.max(3, String(sortiert.length).length);
  const dateien = [];
  for (let i = 0; i < sortiert.length; i++) {
    const e = sortiert[i];
    status(t("Bild") + " " + (i + 1) + " " + t("von") + " " + sortiert.length + " …");
    const bilder = await bilderFuer(e);
    const b = await rahmenBildErzeugen(e, bilder, GESTALTUNG.bildgroesse);
    dateien.push({ name: String(i + 1).padStart(stellen, "0") + "_" + bildDateiname(e), daten: new Uint8Array(await b.blob.arrayBuffer()) });
  }
  return { blob: zipErstellen(dateien), anzahl: dateien.length };
}

function zipKnopf(liste, zipName) {
  const status = el("span", { class: "hilfe", id: "zip-status" });
  const knopf = el("button", { type: "button", class: "knopf", id: "zip-laden", text: "Alle Bilder als ZIP", disabled: !liste.length });
  const nochmal = el("button", { type: "button", class: "knopf", id: "zip-speichern", text: "ZIP speichern", hidden: true });
  let fertig = null;
  async function abgeben() {
    const r = await dateiAbgeben(zipName, fertig.blob);
    status.textContent = r.abgebrochen ? t("Nicht gespeichert")
      : ortText(r, zipName) + " (" + fertig.anzahl + " " + t("Bilder") + ", " + megaByte(fertig.blob.size) + ")";
    status.dataset.fertig = "1";
  }
  async function ausfuehren(neu) {
    knopf.disabled = nochmal.disabled = true;
    delete status.dataset.fertig;
    try {
      if (neu) { fertig = null; nochmal.hidden = true; fertig = await zipBauen(liste, (text) => (status.textContent = text)); nochmal.hidden = false; }
      await abgeben();
    } catch (err) {
      status.textContent = "";
      meldung(t("ZIP fehlgeschlagen") + ": " + err.message, true);
    }
    knopf.disabled = nochmal.disabled = false;
  }
  knopf.addEventListener("click", () => ausfuehren(true));
  nochmal.addEventListener("click", () => ausfuehren(false));
  return el("div", { class: "reihe extras-reihe" }, knopf, nochmal, status,
    el("span", { class: "hilfe", text: t("Bildgröße") + ": " + t(bildGroesse(GESTALTUNG.bildgroesse)[1]) }));
}

/* ---------- Speichern-Zeile für Vorher/Nachher ---------- */
function speichernZeile(erzeugen, dateiname, status) {
  const speichern = el("button", { type: "button", class: "knopf haupt", id: "extras-speichern", text: "Als Bild speichern", onclick: async () => {
    speichern.disabled = true;
    status.textContent = t("Speichere …");
    try {
      const b = await erzeugen();
      const name = dateiname();
      const r = await dateiAbgeben(name, b.blob);
      status.textContent = r.abgebrochen ? t("Nicht gespeichert") : ortText(r, name) + " (" + masseText(b) + ")";
    } catch (err) { status.textContent = ""; meldung(t("Speichern fehlgeschlagen") + ": " + err.message, true); }
    speichern.disabled = false;
  } });
  return el("div", { class: "reihe" }, speichern);
}

/* Vorschau: neu zeichnen, wenn sich etwas ändert (nur das jeweils letzte Ergebnis zählt) */
function vorschauSteuerung(canvas, zeichnen) {
  let nummer = 0, laeuft = Promise.resolve();
  return () => {
    const mein = ++nummer;
    laeuft = laeuft.then(async () => {
      if (mein !== nummer) return;
      try { await zeichnen(canvas, 560); } catch (err) { meldung(err.message, true); }
    });
  };
}
async function canvasZuBild(zeichnen, kante) {
  const c = el("canvas");
  await zeichnen(c, kante);
  const blob = await jpgBlob(c);
  const masse = { breite: c.width, hoehe: c.height };
  c.width = c.height = 1;
  return { blob, ...masse };
}
function wahlEintrag(id, liste, start, wert, beiAenderung, beschriftung) {
  const s = el("select", { class: "auswahl", id, "aria-label": t(beschriftung) });
  for (const e of liste) s.append(el("option", { value: String(e.id), text: eintragText(e, start), selected: e.id === wert }));
  s.addEventListener("change", () => beiAenderung(+s.value));
  return s;
}

/* ---------- Vorher/Nachher ---------- */
const VN_ANORDNUNG = [["neben", "Nebeneinander", ""], ["unter", "Untereinander", ""]];

async function vorherNachherZeichnen(canvas, kante, a, b, richtung, start) {
  await schriftenLaden();
  const R = rahmenJetzt();
  const e = [a, b];
  const bilder = await Promise.all(e.map(bilderFuer));
  const g = e.map((x, i) => geometrieMitRahmen(x, bilder[i], phasenVon(x)));
  const m = 24, kopfHoehe = 120;
  let breiten, hoehen, W, H;
  if (richtung === "unter") {
    breiten = [BILD_BREITE, BILD_BREITE]; hoehen = [g[0].hoehe, g[1].hoehe];
    W = BILD_BREITE + 2 * m; H = m + hoehen[0] + m + hoehen[1] + kopfHoehe;
  } else {
    const gh = 1500;   // gleiche Höhe, die Breite folgt dem Bild: nichts wird beschnitten
    hoehen = [gh, gh]; breiten = g.map((x) => x.breite * gh / x.hoehe);
    W = m + breiten[0] + m + breiten[1] + m; H = m + gh + kopfHoehe;
  }
  const s = kante / Math.max(W, H);
  canvas.width = Math.max(1, Math.round(W * s));
  canvas.height = Math.max(1, Math.round(H * s));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error(t("Bild zu groß für diesen Browser"));
  ctx.fillStyle = R.farbe;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = "high";
  const orte = richtung === "unter"
    ? [{ x: m, y: m }, { x: m, y: m + hoehen[0] + m }]
    : [{ x: m, y: m }, { x: m + breiten[0] + m, y: m }];
  for (let i = 0; i < 2; i++) {
    const t1 = el("canvas");
    eintragMitRahmenZeichnen(t1, e[i], bilder[i], phasenVon(e[i]), s * breiten[i] / g[i].breite, { ohneWasserzeichen: true });
    ctx.drawImage(t1, Math.round(orte[i].x * s), Math.round(orte[i].y * s), Math.round(breiten[i] * s), Math.round(hoehen[i] * s));
    t1.width = t1.height = 1;
  }
  // Beschriftung "Tag X → Tag Y"
  ctx.setTransform(s, 0, 0, s, 0, 0);
  const mitte = W / 2, y = H - kopfHoehe / 2;
  const tag = t("Tag");
  const links = tag + " " + growTag(a, start), rechts = tag + " " + growTag(b, start), pfeil = "  →  ";
  ctx.textBaseline = "middle";
  ctx.font = "700 52px " + SCHRIFT;
  const bl = ctx.measureText(links).width, bp = ctx.measureText(pfeil).width, br = ctx.measureText(rechts).width;
  let x = mitte - (bl + bp + br) / 2;
  ctx.textAlign = "left";
  ctx.fillStyle = R.S.farben.sorte; ctx.fillText(links, x, y); x += bl;
  ctx.fillStyle = ORANGE; ctx.fillText(pfeil, x, y); x += bp;
  ctx.fillStyle = R.S.farben.sorte; ctx.fillText(rechts, x, y);
  wasserzeichenZeichnen(ctx, { x: 0, y: 0, b: W, h: H }, R.logoEcke);
}

function vorherNachherDialog(liste, phasen, name) {
  const sortiert = sortiertNachZeit(liste);
  const start = wachstumsStart(sortiert, phasen);
  let vorher = sortiert[0].id, nachher = sortiert[sortiert.length - 1].id, richtung = "neben", groesse = groesseVorgabe();
  const vorschau = el("canvas", { class: "extras-vorschau", id: "vn-vorschau" });
  const status = el("span", { class: "hilfe", id: "extras-status" });
  const holen = (id) => sortiert.find((x) => x.id === id);
  const zeichnen = (c, kante) => vorherNachherZeichnen(c, kante, holen(vorher), holen(nachher), richtung, start);
  const neuZeichnen = vorschauSteuerung(vorschau, zeichnen);
  const wahl = el("div", { class: "extras-wahl" },
    el("div", { class: "feld" }, el("label", { for: "vn-vorher", text: "Vorher" }),
      wahlEintrag("vn-vorher", sortiert, start, vorher, (id) => { vorher = id; neuZeichnen(); }, "Vorher")),
    el("div", { class: "feld" }, el("label", { for: "vn-nachher", text: "Nachher" }),
      wahlEintrag("vn-nachher", sortiert, start, nachher, (id) => { nachher = id; neuZeichnen(); }, "Nachher")),
    el("div", { class: "feldname", text: "Anordnung" }),
    wahlListe("vn-richtung", VN_ANORDNUNG, richtung, (k) => { richtung = k; neuZeichnen(); }, { quer: true, titel: "Anordnung" }),
    el("div", { class: "feldname", text: "Größe des Bildes" }),
    groessenWahl("vn-groesse", groesse, (k) => { groesse = k; }));
  const d = dialogOeffnen(t("Vorher/Nachher") + " · " + name, [
    el("p", { class: "hilfe", text: "Zwei Einträge nebeneinander oder untereinander, darunter „Tag X → Tag Y“. Gespeichert wird wie ein normales Bild." }),
    el("div", { class: "extras-raster" }, wahl, el("div", {}, vorschau)),
    speichernZeile(() => canvasZuBild(zeichnen, bildGroesse(groesse)[2]), () => bildNameNeu("vorher-nachher", name), status),
    status,
    el("div", { class: "reihe" }, el("button", { type: "button", class: "knopf leise", text: "Schließen", onclick: () => d.schliessen() }))]);
  neuZeichnen();
}

/* ---------- Zeitraffer-Film ---------- */
const ZR_TEMPO = [["langsam", "Langsam", "Jedes Bild 1,2 Sekunden. Zum genauen Hinsehen.", 1200],
  ["mittel", "Mittel", "Jedes Bild 0,6 Sekunden. Für die meisten Filme.", 600],
  ["schnell", "Schnell", "Jedes Bild 0,25 Sekunden. Zeigt das Wachstum als Ganzes.", 250]];
/* Schlüssel, Name, lange Seite in px, Erklärung, Datenrate in Bit/s */
const ZR_GROESSEN = [["klein", "Klein", 1280, "Für Handy und Messenger. Kleine Datei.", 4000000],
  ["mittel", "Mittel", 1600, "Gut für Bildschirm und Forum.", 6000000], ["gross", "Groß", 1920, "Full HD. Die größte Filmgröße.", 8000000]];

/* Zeile vor dem Start: Länge und höchste Dateigröße aus Anzahl × Tempo × Datenrate (1 MB = 1 Million Byte) */
function filmSchaetzung(anzahl, tempoMs, bitrate) {
  const sek = anzahl * tempoMs / 1000, mb = sek * bitrate / 8000000;
  const s = Math.max(1, Math.round(sek)), m = Math.max(1, Math.ceil(mb));
  const zeile = SPRACHE === "en"
    ? anzahl + " pictures, about " + s + (s === 1 ? " second" : " seconds") + ", about " + m + " MB."
    : anzahl + " Bilder, etwa " + s + (s === 1 ? " Sekunde" : " Sekunden") + ", ungefähr " + m + " MB.";
  return { zeile, gross: mb > 100 };
}
/* H.264 Level 5.0: ein niedrigeres Level reicht für diese Bildgrößen nicht, der Encoder würde mitten im Film wechseln */
const ZR_FORMATE = ["video/mp4;codecs=avc1.42E032", "video/mp4;codecs=avc1", "video/mp4",
  "video/webm;codecs=vp8", "video/webm;codecs=vp9", "video/webm"];   // VP8 zuerst: braucht auf dem Handy viel weniger Rechenzeit

function filmFormat() {
  if (typeof MediaRecorder === "undefined" || !HTMLCanvasElement.prototype.captureStream) return null;
  const mime = ZR_FORMATE.find((m) => MediaRecorder.isTypeSupported(m));
  return mime ? { mime, ext: mime.startsWith("video/mp4") ? "mp4" : "webm" } : null;
}

/* Erzeugt den Film auf dem Gerät (Aufnahme der Zeichenfläche). Jeder Eintrag ein Bild, Tage ohne Eintrag fehlen von selbst.
   Alle Bilder haben die Breite 1200 Einheiten; niedrigere werden mittig auf die Rahmenfarbe gesetzt, nichts wird beschnitten.
   Unter dem Bild steht Datum und Grow-Tag. Alle Bilder werden vor der Aufnahme gezeichnet, damit die Länge auch bei
   großen Fotos stimmt. */
async function zeitrafferErzeugen(liste, phasen, tempoMs, kante, bitrate, status, abbruch) {
  const fmt = filmFormat();
  if (!fmt) throw new Error(t("Dieses Gerät kann keine Filme erzeugen."));
  await schriftenLaden();
  const folge = sortiertNachZeit(liste), n = folge.length;
  const start = wachstumsStart(folge, phasen);
  const R = rahmenJetzt();
  const pruefen = () => { if (abbruch.an) throw new Error(t("Abgebrochen")); };
  let maxH = 0;
  for (let i = 0; i < n; i++) {
    pruefen();
    status(t("Bild") + " " + (i + 1) + " " + t("von") + " " + n + " (1/3) …");
    const bilder = await bilderFuer(folge[i]);
    maxH = Math.max(maxH, geometrieMitRahmen(folge[i], bilder, phasenVon(folge[i])).hoehe);
  }
  // Schrift unter dem Bild: im fertigen Film mindestens 26 px hoch, auch bei sehr hohen Bildern und Größe "Klein"
  const UW = BILD_BREITE;
  const schrift = Math.min(96, Math.max(52, Math.ceil(26 * Math.max(UW, maxH + 200) / kante)));
  const streifen = Math.max(110, 2 * schrift), UH = maxH + streifen;
  const s = kante / Math.max(UW, UH);
  const cw = 2 * Math.round(UW * s / 2), ch = 2 * Math.round(UH * s / 2);

  const einzel = [];
  for (let i = 0; i < n; i++) {
    pruefen();
    status(t("Bild") + " " + (i + 1) + " " + t("von") + " " + n + " (2/3) …");
    const e = folge[i];
    const bilder = await bilderFuer(e);
    const tmp = el("canvas");
    const g = eintragMitRahmenZeichnen(tmp, e, bilder, phasenVon(e), cw / UW);
    const c = el("canvas"); c.width = cw; c.height = ch;
    const x = c.getContext("2d");
    x.fillStyle = R.farbe; x.fillRect(0, 0, cw, ch);
    x.imageSmoothingQuality = "high";
    x.drawImage(tmp, 0, Math.round((maxH - g.hoehe) / 2 * cw / UW));
    tmp.width = tmp.height = 1;
    x.setTransform(cw / UW, 0, 0, cw / UW, 0, 0);
    x.textAlign = "center"; x.textBaseline = "middle";
    x.font = "700 " + schrift + "px " + SCHRIFT; x.fillStyle = R.S.farben.sorte;
    x.fillText(datumKurz(e.zeit.slice(0, 10)) + "  ·  " + t("Tag") + " " + growTag(e, start), UW / 2, maxH + streifen / 2);
    einzel.push(await jpgBlob(c));
    c.width = c.height = 1;
  }

  const film = el("canvas"); film.width = cw; film.height = ch;
  const fctx = film.getContext("2d");
  const strom = film.captureStream(30);
  const aufnahme = (quelle) => new MediaRecorder(quelle, { mimeType: fmt.mime, videoBitsPerSecond: bitrate });
  const teile = [];
  let rec = null, fertig = null;
  try {
    let aktuell = await createImageBitmap(einzel[0]);
    /* Startet die Aufnahme. Bei MP4 wird gewartet, bis der Encoder wirklich läuft: davor gezeichnete Bilder gehen verloren. */
    const starten = async (r, ctx) => {
      let laeuft = false;
      r.onstart = () => { laeuft = true; };
      ctx.drawImage(aktuell, 0, 0);
      r.start();
      if (fmt.ext !== "mp4") return;   // WebM verliert am Anfang nichts
      for (const bis = performance.now() + 3000; !laeuft && performance.now() < bis;) { await warte(30); ctx.drawImage(aktuell, 0, 0); }
    };
    if (fmt.ext === "mp4") {
      // kurzer Vorlauf auf eigener Fläche, der verworfen wird: der Encoder ist danach sofort bereit
      const vorlauf = el("canvas"); vorlauf.width = cw; vorlauf.height = ch;
      const vctx = vorlauf.getContext("2d"), vstrom = vorlauf.captureStream(30);
      const probe = aufnahme(vstrom);
      await starten(probe, vctx);
      await new Promise((ok) => { probe.onstop = ok; probe.stop(); });
      vstrom.getTracks().forEach((x) => x.stop());
    }
    pruefen();
    rec = aufnahme(strom);
    rec.ondataavailable = (ev) => { if (ev.data && ev.data.size) teile.push(ev.data); };
    fertig = new Promise((ok, fehler) => { rec.onstop = ok; rec.onerror = (ev) => fehler(ev.error || new Error("Aufnahme fehlgeschlagen")); });
    await starten(rec, fctx);
    const beginn = performance.now();
    for (let i = 0; i < n; i++) {
      pruefen();
      status(t("Bild") + " " + (i + 1) + " " + t("von") + " " + n + " (3/3) …");
      fctx.drawImage(aktuell, 0, 0);
      const naechst = i + 1 < n ? createImageBitmap(einzel[i + 1]) : null;
      const ende = beginn + (i + 1) * tempoMs;   // feste Zeitpunkte: Verzögerungen summieren sich nicht
      while (performance.now() < ende) {
        await warte(Math.max(1, Math.min(40, ende - performance.now())));
        fctx.drawImage(aktuell, 0, 0);   // hält die Aufnahme am Laufen
      }
      if (naechst) { aktuell.close(); aktuell = await naechst; }
    }
    if (fmt.ext === "webm") {   // WebM endet mit dem letzten Einzelbild: Schlussbild, damit die Länge stimmt
      fctx.drawImage(aktuell, 0, 0); await warte(150); fctx.drawImage(aktuell, 0, 0); await warte(30);
    }
    aktuell.close();
  } catch (err) {
    if (rec && rec.state !== "inactive") { rec.onstop = null; rec.stop(); }
    strom.getTracks().forEach((x) => x.stop());
    throw err;
  }
  rec.stop();
  await fertig;
  strom.getTracks().forEach((x) => x.stop());
  const blob = new Blob(teile, { type: fmt.mime.split(";")[0] });
  if (!blob.size) throw new Error(t("Film fehlgeschlagen"));
  return { blob, ext: fmt.ext, anzahl: n, breite: cw, hoehe: ch, sekunden: n * tempoMs / 1000 };
}

function zeitrafferDialog(liste, phasen, teil) {
  let tempo = "mittel", groesse = "mittel", film = null;
  const abbruch = { an: false };
  const status = el("p", { class: "hilfe", id: "zr-status" });
  const fmt = filmFormat();
  const los = el("button", { type: "button", class: "knopf haupt", id: "zr-start", text: "Film erzeugen", disabled: !fmt });
  const nochmal = el("button", { type: "button", class: "knopf", id: "zr-speichern", text: "Film speichern", hidden: true });
  const zu = el("button", { type: "button", class: "knopf leise", id: "zr-zu", text: "Schließen" });
  const schaetzung = el("p", { class: "zr-schaetzung", id: "zr-schaetzung" });
  const warnung = el("p", { class: "hilfe", id: "zr-warnung", text: "Das wird groß. Schnelleres Tempo oder „Klein“ hilft." });
  const tempoVon = () => ZR_TEMPO.find((x) => x[0] === tempo), groesseVon = () => ZR_GROESSEN.find((x) => x[0] === groesse);
  const schaetzen = () => {
    const r = filmSchaetzung(liste.length, tempoVon()[3], groesseVon()[4]);
    schaetzung.textContent = r.zeile;
    warnung.hidden = !r.gross;
  };
  schaetzen();
  const d = dialogOeffnen(t("Zeitraffer-Film"), [
    el("p", { class: "hilfe", text: "Jeder Eintrag ist ein Bild im Film, Tage ohne Eintrag werden übersprungen. Datum und Tag stehen unter dem Bild." }),
    el("div", { class: "feldname", text: "Tempo" }),
    wahlListe("zr-tempo", ZR_TEMPO.map(([k, n, text]) => [k, n, text]), tempo, (k) => { tempo = k; schaetzen(); }, { titel: "Tempo" }),
    el("div", { class: "feldname", text: "Größe" }),
    wahlListe("zr-groesse", ZR_GROESSEN.map(([k, n, px, text]) => [k, t(n) + " · " + px + " px", text]), groesse, (k) => { groesse = k; schaetzen(); }, { titel: "Größe" }),
    schaetzung, warnung,
    fmt ? el("div", { class: "zr-tipps" },
      el("div", { class: "feldname", text: "So wird's gut" }),
      ...["Zum Zeigen: Tempo schnell, Größe klein. Kurze Filme schaut man eher zu Ende, und sie lassen sich leichter hochladen.",
        "Immer vom selben Platz und aus demselben Abstand fotografieren, dann wackelt nichts.",
        "Nimmt das Forum keine Filme an: bei einem Videodienst hochladen und den Link posten.",
        "Der Film entsteht in Echtzeit. Die App so lange offen lassen."].map((text) => el("p", { class: "hilfe", text })))
      : el("p", { class: "hilfe", text: "Dieses Gerät kann keine Filme erzeugen." }),
    el("div", { class: "reihe" }, los, nochmal, zu), status], () => { abbruch.an = true; });
  zu.addEventListener("click", () => d.schliessen());
  async function abgeben() {
    const name = "grow_" + teil + "_zeitraffer." + film.ext;
    const r = await dateiAbgeben(name, film.blob);
    status.textContent = r.abgebrochen ? t("Nicht gespeichert")
      : ortText(r, name) + " (" + film.anzahl + " " + t("Bilder") + ", " + megaByte(film.blob.size) + ")";
    status.dataset.fertig = "1";
  }
  async function ausfuehren(neu) {
    los.disabled = nochmal.disabled = true;
    delete status.dataset.fertig;
    try {
      if (neu) {
        film = null; nochmal.hidden = true;
        film = await zeitrafferErzeugen(liste, phasen, tempoVon()[3], groesseVon()[2], groesseVon()[4],
          (text) => (status.textContent = text), abbruch);
        nochmal.hidden = false;
      }
      if (!abbruch.an) await abgeben();
    } catch (err) {
      if (!abbruch.an) status.textContent = t("Film fehlgeschlagen") + ": " + err.message;
    }
    los.disabled = !filmFormat();
    nochmal.disabled = false;
  }
  los.addEventListener("click", () => ausfuehren(true));
  nochmal.addEventListener("click", () => ausfuehren(false));
}

/* ---------- Hilfetexte "?" ----------
   Kleines "?" neben Überschriften, Beschriftungen und wichtigen Knöpfen. Ein Beobachter setzt sie nach jedem Seitenaufbau
   ein (app.js muss dafür nichts wissen). Eintrag: [Auswahl, Text der Beschriftung (leer = hinter das Element), Deutsch, Englisch].
   Mit Text: bei Knöpfen steht das "?" dahinter, sonst im Element. Was es in einer Fassung nicht gibt, trifft dort nichts. */
const HILFEN = [
  ["#zip-laden", "", "Erzeugt eine ZIP-Datei mit allen Bildern dieser Auswahl, jedes neu gezeichnet in der eingestellten Größe.", "Creates a ZIP file with all pictures of this selection, each redrawn at the selected size."],
  ["#zeitraffer-knopf", "", "Macht aus allen Einträgen einen Film. Jeder Eintrag ist ein Bild, Tage ohne Eintrag werden übersprungen.", "Turns all entries into a film. Every entry is one picture; days without an entry are skipped."],
  ["#vn-knopf", "", "Zeigt zwei Einträge nebeneinander oder untereinander, zum Beispiel den ersten und den neuesten.", "Shows two entries side by side or stacked, for example the first and the latest."],
  ["#inhalt .feldname", "Durchgang", "Ein Durchgang ist ein Anbau von Start bis Ernte. Neue Einträge gehören automatisch zum aktuellen Durchgang.", "A grow run is one cultivation from start to harvest. New entries automatically belong to the current run."],
  ["#inhalt h1", "Neuer Eintrag", "Ein Eintrag mit Fotos. Datum und Bereich sind schon vorbelegt.", "An entry with photos. Date and area are already filled in."],
  ["#inhalt h2", "Art", "Bilder einfügen: 1 bis 4 Fotos ohne Beschnitt. Collage: 2 bis 8 Fotos mit Titel.", "Insert pictures: 1 to 4 photos without cropping. Collage: 2 to 8 photos with a title."],
  ["label", "Titel der Collage", "Der Titel steht vorn in der Leiste unter dem Bild.", "The title is shown first in the caption below the picture."],
  ["label", "Sorte", "Name der Pflanze. Er erscheint in der Leiste unter dem Bild.", "Name of the plant. It appears in the caption below the picture."],
  ["label", "Datum und Uhrzeit", "Wann das Foto gemacht wurde. Davon hängen Phase und Phasen-Tag ab.", "When the photo was taken. Phase and phase day depend on it."],
  ["#inhalt button", "Fotos hinzufügen", "Fotos von diesem Computer auswählen.", "Choose photos from this computer."],
  ["#inhalt button", "Foto mit Kamera aufnehmen", "Öffnet die Kamera und übernimmt das Foto in den Eintrag.", "Opens the camera and adds the photo to the entry."],
  ["#inhalt button", "Aus Galerie wählen", "Vorhandene Fotos von diesem Gerät auswählen.", "Choose existing photos from this device."],
  ["#inhalt .feldname", "Zielform der Collage (im Format Original)", "Die Form des Fotoblocks. Freie Fläche wird gefüllt, nichts wird beschnitten.", "The shape of the photo block. Free space is filled; nothing is cropped."],
  ["#inhalt .feldname", "Anordnung", "Wie die Fotos im Bild liegen. Nichts wird beschnitten.", "How the photos are arranged in the picture. Nothing is cropped."],
  ["#inhalt button", "Bild speichern", "Speichert das fertige Bild mit Rahmen als Datei. Das Original-Foto bleibt unverändert.", "Saves the finished picture with its frame as a file. The original photo stays unchanged."],
  ["#inhalt button", "Bild herunterladen", "Lädt das fertige Bild mit Rahmen als Datei herunter. Das Original-Foto bleibt unverändert.", "Downloads the finished picture with its frame as a file. The original photo stays unchanged."],
  ["#kamera-hinweis", "", "„In Galerie speichern“ legt das fertige Bild mit Rahmen ab, nicht das Original.", "“Save to gallery” stores the finished picture with its frame, not the original."],
  ...["#erkl-galerie", "#erkl-geheim"].map((id) => [id, "",
    "Geheim gespeichert und doch gebraucht? Eintrag öffnen und auf „In Galerie speichern“ tippen. Achtung: Löschst du die App, sind alle Einträge und Fotos darin weg. Bilder in der Galerie bleiben.",
    "Saved secretly and need it after all? Open the entry and tap “Save to gallery”. Careful: if you delete the app, all entries and photos in it are gone. Pictures in the gallery stay."]),
  ["#galerie-ansicht", "", "Legt das fertige Bild mit Rahmen in die Galerie, Album Grow-Tagebuch. Vorhandene Bilder werden nicht überschrieben. Das Original-Foto bleibt unverändert.", "Puts the finished picture with its frame into the gallery, album Grow-Tagebuch. Existing pictures are not overwritten. The original photo stays unchanged."],
  ["#galerie-steckbrief", "", "Legt den Steckbrief als Bild in die Galerie, Album Grow-Tagebuch.", "Puts the summary card as a picture into the gallery, album Grow-Tagebuch."],
  ["#inhalt .feldname", "Format (nur für dieses Bild)", "Gilt nur für dieses eine Bild. Die Einstellung in „Gestaltung“ bleibt unverändert.", "Applies to this one picture only. The setting in “Design” stays unchanged."],
  [".feldname", "Größe des Bildes", "Klein ist für Forum und Handy, Mittel für Bildschirm, Groß zum Ausdrucken. Gemessen an der langen Seite.", "Small is for forums and phones, Medium for screens, Large for printing. Measured on the long side."],
  ["#inhalt label", "Erntedatum (leer = läuft noch)", "Mit einem Erntedatum ist der Durchgang abgeschlossen. Er bleibt trotzdem sichtbar.", "A harvest date closes the grow run. It stays visible anyway."],
  ["#inhalt .feldname", "Phasen", "Zum Beispiel Wachstum und Blüte. Jede gilt ab ihrem Beginn. Daraus kommen der Phasen-Tag im Bild und die Tage in Blüte im Steckbrief.", "For example growth and flower. Each applies from its start. They give the phase day in the picture and the days in flower on the summary card."],
  ["#inhalt button", "Steckbrief erstellen", "Eine Abschlusskarte mit Sorte, Dauer, Durchschnittswerten und einem Foto.", "A closing card with strain, duration, average values and a photo."],
  ["#inhalt button", "Zum aktuellen Durchgang machen", "Neue Einträge landen dann in diesem Durchgang. Es gibt immer genau einen aktuellen.", "New entries then go into this grow run. There is always exactly one current run."],
  ["#inhalt h2", "Neuer Durchgang", "Legt einen Durchgang an und macht ihn gleich zum aktuellen.", "Creates a grow run and makes it the current one right away."],
  ["#inhalt h2", "Logos (Logo 1 und Logo 2)", "Zwei Plätze für eigene Logos (PNG oder JPG, höchstens 2 MB). Welches erscheint, wird unter „Gestaltung“ gewählt.", "Two places for your own logos (PNG or JPG, 2 MB at most). Which one appears is chosen under “Design”."],
  ["#inhalt h2", "Bereiche & Texte", "Bereiche sind zum Beispiel Räume oder Growboxen.", "Areas are for example rooms or grow tents."],
  ["#inhalt label", "Text vor dem Datum", "Kleiner Text vor dem Datum in der Leiste der Bilder. Leer lassen, wenn nicht gewünscht.", "Small text before the date in the picture caption. Leave empty if not wanted."],
  ["#inhalt label", "Standard-Sorte", "Wird bei jedem neuen Eintrag als Sorte vorbelegt.", "Pre-filled as strain for every new entry."],
  ["#inhalt h2", "Lokaler Datenordner", "Hier liegen Einträge und Fotos auf diesem Gerät.", "Entries and photos are stored here on this device."],
  ["#inhalt h2", "Sicherung", "Sicherung speichern packt alle Einträge und Fotos in eine Datei. Sicherung einlesen ersetzt alles auf diesem Gerät.", "Saving a backup packs all entries and photos into one file. Loading a backup replaces everything on this device."],
  ["h2", "Stil der Oberfläche", "Hell oder dunkel für die Bedienung. Die fertigen Bilder bleiben gleich.", "Light or dark for the interface. The finished pictures stay the same."],
  ["h2", "Schriftgröße", "Nur für die Bedienung. Die Bilder ändern sich nicht.", "For the interface only. The pictures do not change."],
  ["h2", "Rahmen", "Schwarz-Gold hat einen schwarzen Rand mit Goldlinien, Blau mit Goldlinie einen schmalen blauen Rand. Schlicht ist schmal mit feiner Linie, Passepartout wie ein Bilderrahmen, Galerie dunkel mit goldenen Linien.", "Black-Gold has a black border with gold lines, Blue with gold line a narrow blue border. Plain is narrow with a fine line, Passe-partout like a picture frame, Gallery dark with gold lines."],
  ["h2", "Rahmenfarbe", "Sechs feste Farben oder eine eigene. Schrift und Linien passen sich an.", "Six fixed colours or your own. Text and lines adapt."],
  ["h2", "Rahmenbreite", "Wie breit der Rand um die Fotos ist. Schmal lässt mehr Platz für das Foto.", "How wide the border around the photos is. Narrow leaves more room for the photo."],
  ["h2", "Lückenfüller", "Wenn eine Collage die Fläche nicht ganz ausfüllt, füllt diese Farbe den Rest.", "If a collage does not fill the area completely, this colour fills the rest."],
  ["h2", "Format des Bildes", "Original: so hoch, wie die Fotos es ergeben. 16:9 quer für Bildschirme, 9:16 hoch fürs Handy. Nichts wird beschnitten.", "Original: as tall as the photos make it. 16:9 landscape for screens, 9:16 portrait for phones. Nothing is cropped."],
  ["h2", "Position der Leiste", "Unten, oben, links oder rechts. Links und rechts steht der Text als Spalte untereinander.", "Bottom, top, left or right. On the left and right the text is a column."],
  ["h2", "Logo", "Logo 1, Logo 2 oder aus. Bei Schwarz-Gold steht es rund in der Leiste, sonst klein in einer Ecke des Fotos.", "Logo 1, Logo 2 or off. With Black-Gold it sits round in the caption, otherwise small in a corner of the photo."],
  ["h2", "Logo-Ecke", "In welcher Ecke des Fotos das Logo klein steht.", "In which corner of the photo the logo sits."],
  ["h2", "Wasserzeichen", "Logo oder Text über dem Foto, damit man sieht, von wem es ist. Standard ist aus.", "Logo or text over the photo so people can see who it is from. Default is off."],
  [".feldname", "Fertige Vorgaben", "Ein Tipp setzt Position und Stärke auf einen Schlag. Danach lässt sich alles einzeln ändern.", "One tap sets position and strength at once. Afterwards everything can be changed individually."],
  [".feldname", "Position", "Klein in der Ecke stört am wenigsten, mittig ist gut sichtbar, schräg schützt am besten.", "Small in a corner disturbs least, centred is clearly visible, diagonal protects best."],
  [".feldname", "Stärke", "Zart ist kaum zu sehen, deutlich überdeckt das Foto spürbar.", "Subtle is hardly visible, strong clearly covers the photo."],
  ["h2", "Größe der fertigen Bilder", "Voreinstellung für alle Bilder. Beim Speichern lässt sie sich für ein einzelnes Bild ändern.", "Default for all pictures. When saving, it can be changed for a single picture."],
];
for (const h of HILFEN) EN[h[2]] = h[3];

function hilfeKnopf(text) {
  const wrap = el("span", { class: "hilfe-wrap" });
  const tx = el("span", { class: "hilfe-text", role: "note", hidden: true, text: t(text) });
  const k = el("button", { type: "button", class: "hilfe-knopf", "aria-label": "Hilfe", title: "Hilfe", "aria-expanded": "false", text: "?" });
  k.addEventListener("click", (ev) => {
    ev.preventDefault(); ev.stopPropagation();
    const auf = tx.hidden;
    tx.hidden = !auf;
    k.setAttribute("aria-expanded", String(auf));
  });
  wrap.append(k, tx);
  return wrap;
}

function hilfenEinfuegen() {
  hilfeGeplant = false;
  if (typeof el !== "function") return;   // app.js ist noch nicht geladen: beim nächsten Seitenaufbau nochmal
  for (const [auswahl, titel, de] of HILFEN) {
    document.querySelectorAll(auswahl).forEach((n) => {
      if (n.dataset.hilfe) return;
      if (titel) {
        const k = n.firstChild;
        const roh = k && k.nodeType === 3 ? k.nodeValue.trim() : "";
        if (roh !== titel && roh !== EN[titel]) return;
      }
      n.dataset.hilfe = "1";
      if (titel && n.tagName !== "BUTTON") n.append(hilfeKnopf(de));
      else n.after(hilfeKnopf(de));
    });
  }
}
let hilfeGeplant = false;
new MutationObserver(() => {
  if (hilfeGeplant) return;
  hilfeGeplant = true;
  requestAnimationFrame(hilfenEinfuegen);
}).observe(document.body, { childList: true, subtree: true });
