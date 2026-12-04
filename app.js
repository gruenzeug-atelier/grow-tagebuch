"use strict";

const inhalt = document.getElementById("inhalt");
let DB = null;
let EINSTELLUNGEN = {};
let meldungTimer = null;

/* ---------- Grundfunktionen für gestaltung.js und Oberfläche ---------- */
function el(tag, attrs, ...kinder) {
  const n = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === "text") n.textContent = String(v);
      else if (k === "class") n.className = v;
      else if (k === "checked" || k === "disabled" || k === "selected") n[k] = Boolean(v);
      else if (k === "value") n.value = v;
      else if (k.startsWith("on") && typeof v === "function") n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, String(v));
    }
  }
  for (const c of kinder.flat()) {
    if (c === null || c === undefined || c === false) continue;
    n.append(typeof c === "string" ? document.createTextNode(c) : c);
  }
  return n;
}

function bildLaden(url) {
  return new Promise((ok, fehler) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => ok(img);
    img.onerror = () => fehler(new Error(t("Bild konnte nicht geladen werden")));
    img.src = url;
  });
}

function meldung(text, istFehler) {
  const m = document.getElementById("meldung");
  m.textContent = t(text);
  m.className = "meldung" + (istFehler ? " fehler" : "");
  m.hidden = false;
  clearTimeout(meldungTimer);
  meldungTimer = setTimeout(() => { m.hidden = true; }, 4000);
}

function phasenVon(eintrag) {
  if (!eintrag || eintrag.bereich === "individuell") return [];
  const d = DB.durchgaenge.find((x) => x.id === eintrag.durchgang_id) || aktuellerDurchgang();
  return d ? (d.phasen || []) : [];
}

function aktuellerDurchgang() {
  return DB.durchgaenge.find((d) => d.aktuell) || DB.durchgaenge[0] || null;
}

function jetztIso() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "T" +
    p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds());
}

function pngNameFuer(e) {
  return bildDateiname(e).replace(/\.jpg$/i, ".png");
}

function canvasZuPngBytes(canvas) {
  return new Promise((ok, fehler) => {
    canvas.toBlob(async (blob) => {
      if (!blob) return fehler(new Error("PNG konnte nicht erzeugt werden."));
      ok(new Uint8Array(await blob.arrayBuffer()));
    }, "image/png");
  });
}

/* ---------- Anbindung an lokale Dateien ---------- */
gestaltungAnbindung = {
  laden: async () => (DB ? DB.gestaltung : {}),
  speichern: async (teil) => {
    DB.gestaltung = { ...DB.gestaltung, ...teil };
    await window.growApi.datenSpeichern(DB);
    return DB.gestaltung;
  },
  fotoUrl: (datei) => window.growApi.fotoUrl(datei)
};

function einstellungenAnwenden() {
  EINSTELLUNGEN = DB.einstellungen;
  BEREICHE = EINSTELLUNGEN.bereiche || [];
  VORSATZ = EINSTELLUNGEN.vorsatz || "";
  STANDARD_SORTE = EINSTELLUNGEN.standard_sorte || "";
}

async function logosLaden() {
  const l = (DB.einstellungen && DB.einstellungen.logos) || {};
  await Promise.all([
    logoLaden(l[1] ? window.growApi.logoUrl(l[1]) : "", 1),
    logoLaden(l[2] ? window.growApi.logoUrl(l[2]) : "", 2)
  ]);
}

async function dbSpeichern() {
  await window.growApi.datenSpeichern(DB);
}

/* ---------- Navigation / Routing ---------- */
async function route() {
  const hash = location.hash || "#/";
  if (hash === "#/" || hash === "") return uebersichtSeite();
  if (hash === "#/neu") return editorSeite(null);
  if (hash.startsWith("#/bearbeiten/")) return editorSeite(Number(hash.split("/")[2]));
  if (hash.startsWith("#/eintrag/")) return ansichtSeite(Number(hash.split("/")[2]));
  if (hash === "#/durchgaenge") return durchgaengeSeite();
  if (hash === "#/gestaltung") return gestaltungSeite();
  if (hash === "#/einstellungen") return einstellungenSeite();
  return uebersichtSeite();
}

window.addEventListener("hashchange", route);

/* ---------- Übersicht ---------- */
let filterArt = "alle";
let filterDurchgang = "aktuell";

async function uebersichtSeite() {
  const akt = aktuellerDurchgang();
  if (filterDurchgang === "aktuell" && akt) filterDurchgang = akt.id;

  const dgWahl = el("select", { class: "auswahl" },
    ...DB.durchgaenge.map((d) => el("option", { value: String(d.id), selected: filterDurchgang === d.id, text: d.name + (d.aktuell ? " (aktuell)" : "") })),
    el("option", { value: "individuell", selected: filterDurchgang === "individuell", text: "Individuell" }),
    el("option", { value: "alle", selected: filterDurchgang === "alle", text: "Alle" })
  );
  dgWahl.addEventListener("change", () => {
    filterDurchgang = dgWahl.value === "individuell" || dgWahl.value === "alle" ? dgWahl.value : Number(dgWahl.value);
    uebersichtSeite();
  });

  const gefiltert = DB.eintraege.filter((e) => {
    if (filterArt === "eintrag" && e.art === "collage") return false;
    if (filterArt === "collage" && e.art !== "collage") return false;
    if (filterDurchgang === "individuell") return e.bereich === "individuell";
    if (typeof filterDurchgang === "number") return e.bereich !== "individuell" && e.durchgang_id === filterDurchgang;
    return true;
  }).sort((a, b) => (a.zeit > b.zeit ? -1 : a.zeit < b.zeit ? 1 : b.id - a.id));

  const kopf = el("div", { class: "glas uebersicht-kopf" },
    el("div", { class: "filter-reihe" },
      el("span", { class: "feldname", text: "Durchgang" }), dgWahl
    ),
    el("div", { class: "filter-reihe" },
      el("span", { class: "feldname", text: "Art" }),
      ...[["alle", "Alles"], ["eintrag", "Nur Einträge"], ["collage", "Nur Collagen"]].map(([k, n]) =>
        el("button", {
          type: "button",
          class: "knopf klein" + (filterArt === k ? " an" : ""),
          text: n,
          onclick: () => { filterArt = k; uebersichtSeite(); }
        })
      )
    )
  );

  if (!gefiltert.length) {
    inhalt.replaceChildren(kopf, el("div", { class: "leer", text: "Noch keine Einträge vorhanden." }));
    return;
  }

  const raster = el("div", { class: "raster" });
  inhalt.replaceChildren(kopf, raster);

  for (const e of gefiltert) {
    const img = el("img", { alt: "" });
    const kachel = el("a", { class: "kachel", href: "#/eintrag/" + e.id },
      e.art === "collage" ? el("span", { class: "collage-marke", text: "Collage" }) : null,
      img,
      el("div", { class: "info" },
        e.art === "collage" && e.titel ? el("div", { class: "titel", text: e.titel }) : null,
        el("div", { class: "datum", text: datumText(e.zeit, false) }),
        el("div", { class: "bereich", text: bereichName(e) }),
        el("div", { class: "phase", text: phaseFuer(e.zeit.slice(0, 10), phasenVon(e)) })
      )
    );
    raster.append(kachel);
    bilderFuer(e).then((bilder) => {
      const c = el("canvas");
      eintragMitRahmenZeichnen(c, e, bilder, phasenVon(e), 0.35);
      img.src = c.toDataURL("image/jpeg", 0.8);
      c.width = c.height = 1;
    }).catch(() => {});
  }
}

/* ---------- Einzelansicht + PNG-Export ---------- */
async function ansichtSeite(id) {
  const e = DB.eintraege.find((x) => x.id === id);
  if (!e) {
    inhalt.replaceChildren(el("div", { class: "leer", text: "Eintrag nicht gefunden." }));
    return;
  }
  await schriftenLaden();
  const bilder = await bilderFuer(e);
  const canvas = el("canvas", { id: "bild" });

  const ausgabe = {
    format: (e.ausgabe && e.ausgabe.format) || GESTALTUNG.format || "original",
    leiste: (e.ausgabe && e.ausgabe.leiste) || GESTALTUNG.leiste || "unten",
    logo_nr: (e.ausgabe && e.ausgabe.logo_nr) || GESTALTUNG.logo_nr || "1",
    groesse: GESTALTUNG.bildgroesse || "mittel"
  };

  const zeichnen = () => {
    const kopie = { ...e, ausgabe: { format: ausgabe.format, leiste: ausgabe.leiste, logo_nr: ausgabe.logo_nr } };
    eintragZeichnen(canvas, kopie, bilder, phasenVon(e));
    ansichtEinpassen();
  };

  const exportKnopf = el("button", {
    type: "button",
    class: "knopf haupt",
    text: "PNG teilen / speichern",
    onclick: async () => {
      exportKnopf.disabled = true;
      try {
        const kopie = { ...e, ausgabe: { format: ausgabe.format, leiste: ausgabe.leiste, logo_nr: ausgabe.logo_nr } };
        const phasen = phasenVon(e);
        const c = el("canvas");
        eintragMitRahmenZeichnen(c, kopie, bilder, phasen, groesseSkala(kopie, bilder, phasen, ausgabe.groesse));
        const bytes = await canvasZuPngBytes(c);
        c.width = c.height = 1;
        const res = await window.growApi.pngSpeichern(pngNameFuer(e), bytes);
        if (!res.abgebrochen) meldung("PNG bereitgestellt.");
      } catch (err) {
        meldung("Export fehlgeschlagen: " + err.message, true);
      } finally {
        exportKnopf.disabled = false;
      }
    }
  });

  const aktionen = el("div", { class: "glas aktionen" },
    el("a", { class: "knopf leise", href: "#/", text: "◀ Zurück zur Übersicht" }),
    exportKnopf,
    el("div", { class: "feldname", text: "Format (nur für dieses Bild)" }),
    formatWahl("ansicht-format", ausgabe.format, (k) => { ausgabe.format = k; zeichnen(); }),
    el("div", { class: "feldname", text: "Position der Leiste" }),
    wahlListe("ansicht-leiste", LEISTEN_ORTE, ausgabe.leiste, (k) => { ausgabe.leiste = k; zeichnen(); }, { quer: true }),
    el("div", { class: "feldname", text: "Logo" }),
    wahlListe("ansicht-logo", LOGO_WAHL, ausgabe.logo_nr, (k) => { ausgabe.logo_nr = k; zeichnen(); }, { quer: true }),
    el("div", { class: "feldname", text: "Größe des Bildes" }),
    groessenWahl("ansicht-groesse", ausgabe.groesse, (k) => { ausgabe.groesse = k; }),
    el("a", { class: "knopf", href: "#/bearbeiten/" + e.id, text: "Ändern" }),
    el("button", {
      type: "button",
      class: "knopf gefahr",
      text: "Löschen",
      onclick: async () => {
        if (!confirm("Eintrag wirklich löschen? Die lokalen Fotos werden mit gelöscht.")) return;
        for (const f of e.fotos) await window.growApi.fotoLoeschen(f.datei);
        DB.eintraege = DB.eintraege.filter((x) => x.id !== e.id);
        await dbSpeichern();
        meldung("Eintrag gelöscht.");
        location.hash = "#/";
      }
    })
  );

  inhalt.replaceChildren(el("div", { class: "ansicht" }, canvas, aktionen));
  zeichnen();
}

/* ---------- Editor (Eintrag 1–4 Fotos & Collage 2–8 Fotos) ---------- */
async function editorSeite(editId) {
  const bestehend = editId ? DB.eintraege.find((x) => x.id === editId) : null;
  const aktDg = aktuellerDurchgang();
  const zustand = bestehend ? JSON.parse(JSON.stringify(bestehend)) : {
    id: null,
    art: "eintrag",
    anordnung: "1x1",
    format: "4:5",
    titel: "",
    zeit: jetztIso(),
    durchgang_id: aktDg ? aktDg.id : 1,
    bereich: BEREICHE.length ? BEREICHE[0].schluessel : "individuell",
    bereich_name: "",
    sorte: STANDARD_SORTE || "",
    groesse: "",
    text: "",
    werte: [],
    zeige_temp: true,
    zeige_feuchte: true,
    fotos: []
  };

  let geladeneOriginale = [];
  if (zustand.fotos.length) {
    geladeneOriginale = await Promise.all(
      zustand.fotos.map((f) => bildLaden(gestaltungAnbindung.fotoUrl(f.datei)).catch(() => null))
    );
  }

  let tempWert = (zustand.werte.find((w) => w.label === "Temperatur") || {}).wert || "";
  let feuchteWert = (zustand.werte.find((w) => w.label === "Luftfeuchte") || {}).wert || "";
  const vorschau = el("canvas", { id: "editor-vorschau" });
  const formular = el("div");

  function gedrehteBilder() {
    return zustand.fotos.map((f, i) => drehBild(geladeneOriginale[i], f.drehung));
  }

  function vorschauZeichnen() {
    const werte = [];
    if (String(tempWert).trim()) werte.push({ label: "Temperatur", wert: String(tempWert).trim(), einheit: "°C" });
    if (String(feuchteWert).trim()) werte.push({ label: "Luftfeuchte", wert: String(feuchteWert).trim(), einheit: "%" });
    zustand.werte = werte;
    if (!zustand.fotos.length) {
      eintragZeichnen(vorschau, { ...zustand, fotos: [{}] }, [null], phasenVon(zustand), { nummern: true });
      return;
    }
    eintragZeichnen(vorschau, zustand, gedrehteBilder(), phasenVon(zustand), { nummern: true });
  }

  async function fotoDateienUebernehmen(dateinamen) {
    const max = zustand.art === "collage" ? COLLAGE_MAX : 4;
    for (const datei of dateinamen) {
      if (zustand.fotos.length >= max) {
        meldung("Höchstens " + max + " Fotos.", true);
        break;
      }
      const img = await bildLaden(gestaltungAnbindung.fotoUrl(datei));
      zustand.fotos.push({ datei, drehung: 0 });
      geladeneOriginale.push(img);
    }
    zustand.anordnung = anordnungFuer(zustand.art, zustand.fotos.length || 1, zustand.anordnung);
    aufbauen();
  }

  function aufbauen() {
    const max = zustand.art === "collage" ? COLLAGE_MAX : 4;
    const frei = Math.max(0, max - zustand.fotos.length);

    const anordnungen = zustand.art === "collage"
      ? collageWahl(Math.max(COLLAGE_MIN, zustand.fotos.length))
      : (ANORDNUNGEN.eintrag[Math.max(1, Math.min(4, zustand.fotos.length))] || ["1x1"]);

    const fotokarten = zustand.fotos.map((f, i) => {
      const mini = el("canvas");
      const b = drehBild(geladeneOriginale[i], f.drehung);
      if (b) {
        const w = 220, h = Math.round(w * (b.height || b.naturalHeight) / (b.width || b.naturalWidth));
        mini.width = w; mini.height = h;
        fotoZeichnen(mini.getContext("2d"), b, { x: 0, y: 0, b: w, h });
      }
      const tausch = el("select", { class: "platz-wahl" },
        el("option", { value: "", text: "Tauschen mit Platz …" }),
        ...zustand.fotos.map((_, j) => j === i ? null : el("option", { value: String(j), text: "Platz " + (j + 1) }))
      );
      tausch.addEventListener("change", () => {
        if (tausch.value === "") return;
        const j = Number(tausch.value);
        [zustand.fotos[i], zustand.fotos[j]] = [zustand.fotos[j], zustand.fotos[i]];
        [geladeneOriginale[i], geladeneOriginale[j]] = [geladeneOriginale[j], geladeneOriginale[i]];
        aufbauen();
      });
      return el("div", { class: "fotokarte" },
        el("div", { class: "nr" }, el("span", { class: "platznr", text: String(i + 1) }), "Foto " + (i + 1)),
        mini,
        el("div", { class: "reihe" },
          el("button", {
            type: "button", class: "knopf klein", text: "↻ Drehen",
            onclick: () => { f.drehung = ((f.drehung || 0) + 90) % 360; aufbauen(); }
          }),
          tausch,
          el("button", {
            type: "button", class: "knopf klein gefahr", text: "Entfernen",
            onclick: () => {
              zustand.fotos.splice(i, 1);
              geladeneOriginale.splice(i, 1);
              zustand.anordnung = anordnungFuer(zustand.art, zustand.fotos.length || 1, zustand.anordnung);
              aufbauen();
            }
          })
        )
      );
    });

    formular.replaceChildren(
      el("div", { class: "glas feld" },
        el("h2", { text: "Art" }),
        el("div", { class: "wahl-reihe" },
          el("button", {
            type: "button", class: "knopf wahl" + (zustand.art === "eintrag" ? " an" : ""),
            onclick: () => {
              if (zustand.fotos.length > 4) return meldung("Für normale Einträge erst auf maximal 4 Fotos reduzieren.", true);
              zustand.art = "eintrag";
              zustand.anordnung = anordnungFuer("eintrag", zustand.fotos.length || 1, zustand.anordnung);
              aufbauen();
            }
          }, el("span", { class: "wahl-titel", text: "Bilder einfügen" }), el("span", { class: "wahl-text", text: "1 bis 4 Fotos" })),
          el("button", {
            type: "button", class: "knopf wahl" + (zustand.art === "collage" ? " an" : ""),
            onclick: () => {
              zustand.art = "collage";
              zustand.anordnung = anordnungFuer("collage", Math.max(2, zustand.fotos.length), zustand.anordnung);
              aufbauen();
            }
          }, el("span", { class: "wahl-titel", text: "Collage erstellen" }), el("span", { class: "wahl-text", text: "2 bis 8 Fotos" }))
        )
      ),
      el("div", { class: "glas feld" },
        el("h2", { text: "1. Sorte, Datum und Bereich" }),
        zustand.art === "collage" ? el("div", { class: "feld" },
          el("label", { text: "Titel der Collage" }),
          el("input", {
            type: "text", value: zustand.titel || "", placeholder: "z. B. Blüte Woche 2",
            oninput: (ev) => { zustand.titel = ev.target.value; vorschauZeichnen(); }
          })
        ) : null,
        el("div", { class: "feld" },
          el("label", { text: "Sorte" }),
          el("input", {
            type: "text", value: zustand.sorte || "",
            oninput: (ev) => { zustand.sorte = ev.target.value; vorschauZeichnen(); }
          })
        ),
        el("div", { class: "feld" },
          el("label", { text: "Datum und Uhrzeit" }),
          el("input", {
            type: "datetime-local", value: String(zustand.zeit || "").slice(0, 16),
            oninput: (ev) => { zustand.zeit = ev.target.value + ":00"; vorschauZeichnen(); }
          })
        ),
        el("div", { class: "feld" },
          el("label", { text: "Bereich" }),
          el("select", {
            class: "auswahl",
            onchange: (ev) => { zustand.bereich = ev.target.value; aufbauen(); }
          },
            ...BEREICHE.map((b) => el("option", { value: b.schluessel, selected: zustand.bereich === b.schluessel, text: b.name })),
            el("option", { value: "individuell", selected: zustand.bereich === "individuell", text: "Individuell" })
          )
        ),
        zustand.bereich === "individuell" ? el("div", { class: "feld" },
          el("label", { text: "Eigener Name des Bereichs" }),
          el("input", {
            type: "text", value: zustand.bereich_name || "", placeholder: "z. B. Garten",
            oninput: (ev) => { zustand.bereich_name = ev.target.value; vorschauZeichnen(); }
          })
        ) : null
      ),
      el("div", { class: "glas feld" },
        el("h2", { text: zustand.art === "collage" ? "2. Collage: Fotos und Anordnung" : "2. Fotos (1 bis 4)" }),
        el("div", { class: "fussleiste feld" },
          el("button", {
            type: "button", class: "knopf haupt", text: "Foto mit Kamera aufnehmen", disabled: frei <= 0,
            onclick: async () => {
              try {
                const d = await window.growApi.fotoAusKamera();
                if (d) await fotoDateienUebernehmen([d]);
              } catch (err) {
                meldung("Kamera abgebrochen oder Fehler: " + err.message, true);
              }
            }
          }),
          el("button", {
            type: "button", class: "knopf", text: "Aus Galerie wählen", disabled: frei <= 0,
            onclick: async () => {
              try {
                const liste = await window.growApi.fotosAusGalerie(frei);
                if (liste.length) await fotoDateienUebernehmen(liste);
              } catch (err) {
                meldung("Galerie abgebrochen oder Fehler: " + err.message, true);
              }
            }
          })
        ),
        zustand.art === "collage" ? el("div", { class: "feld" },
          el("div", { class: "feldname", text: "Zielform der Collage (im Format Original)" }),
          wahlListe("collage-format", COLLAGE_FORMATE.map(([k, n]) => [k, n, ""]), zustand.format, (k) => { zustand.format = k; vorschauZeichnen(); }, { quer: true })
        ) : null,
        el("div", { class: "feld" },
          el("div", { class: "feldname", text: "Anordnung" }),
          el("div", { class: "reihe" },
            ...anordnungen.map((a) => el("button", {
              type: "button",
              class: "knopf klein" + (zustand.anordnung === a ? " an" : ""),
              text: ANORDNUNG_NAME[a] || a,
              onclick: () => { zustand.anordnung = a; aufbauen(); }
            }))
          )
        ),
        el("div", { class: "fotoliste" }, ...fotokarten)
      ),
      el("div", { class: "glas feld" },
        el("h2", { text: "3. Temperatur, Luftfeuchte & Notiz" }),
        el("div", { class: "feld" },
          el("label", { text: "Temperatur in °C" }),
          el("input", { type: "text", value: tempWert, placeholder: "leer lassen = keine Angabe", oninput: (ev) => { tempWert = ev.target.value; vorschauZeichnen(); } })
        ),
        el("div", { class: "feld" },
          el("label", { text: "Luftfeuchte in %" }),
          el("input", { type: "text", value: feuchteWert, placeholder: "leer lassen = keine Angabe", oninput: (ev) => { feuchteWert = ev.target.value; vorschauZeichnen(); } })
        ),
        el("div", { class: "feld" },
          el("label", { text: "Pflanzengröße in cm" }),
          el("input", { type: "text", value: zustand.groesse || "", oninput: (ev) => { zustand.groesse = ev.target.value; vorschauZeichnen(); } })
        ),
        el("div", { class: "feld" },
          el("label", { text: "Text" }),
          el("textarea", { value: zustand.text || "", oninput: (ev) => { zustand.text = ev.target.value; vorschauZeichnen(); } })
        ),
        el("div", { class: "fussleiste" },
          el("button", {
            type: "button", class: "knopf haupt", text: "Speichern",
            onclick: async () => {
              if (!zustand.fotos.length) return meldung("Bitte mindestens ein Foto hinzufügen.", true);
              if (zustand.art === "collage" && zustand.fotos.length < 2) return meldung("Eine Collage braucht mindestens 2 Fotos.", true);
              vorschauZeichnen();
              if (bestehend) {
                const idx = DB.eintraege.findIndex((x) => x.id === bestehend.id);
                DB.eintraege[idx] = zustand;
              } else {
                zustand.id = DB.naechsteId++;
                DB.eintraege.push(zustand);
              }
              await dbSpeichern();
              meldung("Gespeichert.");
              location.hash = "#/eintrag/" + zustand.id;
            }
          }),
          el("a", { class: "knopf leise", href: bestehend ? "#/eintrag/" + bestehend.id : "#/", text: "Abbrechen" })
        )
      )
    );
    vorschauZeichnen();
  }

  inhalt.replaceChildren(
    el("h1", { text: bestehend ? "Eintrag ändern" : "Neuer Eintrag" }),
    el("div", { class: "editor" },
      formular,
      el("div", { class: "vorschau" }, el("div", { class: "feldname", text: "Vorschau" }), vorschau)
    )
  );
  aufbauen();
}

/* ---------- Durchgänge, Phasen & Steckbrief ---------- */
function durchgaengeSeite() {
  const liste = el("div");
  for (const d of DB.durchgaenge) {
    const phasenBox = el("div");
    const phasenZeichnen = () => {
      phasenBox.replaceChildren(
        ...(d.phasen || []).map((p, i) => el("div", { class: "phase-zeile" },
          el("input", { type: "text", value: p.name, oninput: (ev) => { p.name = ev.target.value; } }),
          el("input", { type: "date", value: p.start, oninput: (ev) => { p.start = ev.target.value; } }),
          el("button", {
            type: "button", class: "knopf klein gefahr", text: "Entfernen",
            onclick: () => { d.phasen.splice(i, 1); phasenZeichnen(); }
          })
        ))
      );
    };
    phasenZeichnen();

    liste.append(
      el("div", { class: "glas feld" },
        el("h2", { text: d.name + (d.aktuell ? " (aktuell)" : "") }),
        el("div", { class: "feld" },
          el("label", { text: "Name" }),
          el("input", { type: "text", value: d.name, oninput: (ev) => { d.name = ev.target.value; } })
        ),
        el("div", { class: "feld" },
          el("label", { text: "Erntedatum (leer = läuft noch)" }),
          el("input", { type: "date", value: d.ernte || "", oninput: (ev) => { d.ernte = ev.target.value; } })
        ),
        el("div", { class: "feldname", text: "Phasen" }),
        phasenBox,
        el("div", { class: "fussleiste" },
          el("button", {
            type: "button", class: "knopf klein", text: "+ Phase hinzufügen",
            onclick: () => { d.phasen.push({ name: "Blüte", start: new Date().toISOString().slice(0, 10) }); phasenZeichnen(); }
          }),
          el("button", {
            type: "button", class: "knopf haupt", text: "Speichern",
            onclick: async () => { await dbSpeichern(); meldung("Durchgang gespeichert."); durchgaengeSeite(); }
          }),
          !d.aktuell ? el("button", {
            type: "button", class: "knopf", text: "Zum aktuellen Durchgang machen",
            onclick: async () => {
              DB.durchgaenge.forEach((x) => { x.aktuell = x.id === d.id; });
              await dbSpeichern();
              durchgaengeSeite();
            }
          }) : null,
          el("button", {
            type: "button", class: "knopf", text: "Steckbrief erstellen",
            onclick: () => steckbriefDialog(d)
          })
        )
      )
    );
  }

  const neuName = el("input", { type: "text", placeholder: "z. B. Durchgang 2" });
  inhalt.replaceChildren(
    el("h1", { text: "Durchgänge" }),
    liste,
    el("div", { class: "glas feld" },
      el("h2", { text: "Neuer Durchgang" }),
      el("div", { class: "feld" }, neuName),
      el("button", {
        type: "button", class: "knopf haupt", text: "Anlegen",
        onclick: async () => {
          const name = neuName.value.trim();
          if (!name) return meldung("Bitte einen Namen eintragen.", true);
          DB.durchgaenge.forEach((x) => { x.aktuell = false; });
          const neuId = Math.max(0, ...DB.durchgaenge.map((x) => x.id)) + 1;
          DB.durchgaenge.push({ id: neuId, name, aktuell: true, ernte: "", phasen: [{ name: "Wachstum", start: new Date().toISOString().slice(0, 10) }] });
          await dbSpeichern();
          durchgaengeSeite();
        }
      })
    )
  );
}

async function steckbriefDialog(durchgang) {
  const eintraege = DB.eintraege
    .filter((e) => e.bereich !== "individuell" && e.durchgang_id === durchgang.id)
    .sort((a, b) => (a.zeit < b.zeit ? -1 : 1));

  const fotos = [];
  for (const e of eintraege) {
    for (const f of e.fotos) fotos.push({ datei: f.datei, drehung: f.drehung, zeit: e.zeit });
  }
  let gewaehlt = fotos.length ? fotos.length - 1 : -1;

  const start = (durchgang.phasen && durchgang.phasen[0] && durchgang.phasen[0].start) || (eintraege[0] && eintraege[0].zeit.slice(0, 10)) || "";
  const ende = durchgang.ernte || (eintraege.length ? eintraege[eintraege.length - 1].zeit.slice(0, 10) : "");
  const tage = (a, b) => a && b ? Math.max(1, Math.round((Date.parse(b) - Date.parse(a)) / 86400000) + 1) : 0;
  const bluete = (durchgang.phasen || []).find((p) => /blüte|bluete|flower/i.test(p.name));

  const schnitt = (label) => {
    const werte = eintraege
      .map((e) => (e.werte || []).find((w) => w.label === label))
      .filter(Boolean)
      .map((w) => parseFloat(String(w.wert).replace(",", ".")))
      .filter((n) => !Number.isNaN(n));
    return werte.length ? (werte.reduce((a, b) => a + b, 0) / werte.length).toFixed(1).replace(".", ",") : "";
  };

  const sorten = [...new Set(eintraege.map((e) => e.sorte).filter(Boolean))];
  const zeilen = [];
  if (sorten.length) zeilen.push(["Sorte", sorten.join(", ")]);
  if (start) zeilen.push(["Start", start.split("-").reverse().join(".")]);
  if (ende) zeilen.push(["Ende", ende.split("-").reverse().join(".")]);
  if (start && ende) zeilen.push(["Dauer", tage(start, ende) + " Tage"]);
  if (bluete && ende) zeilen.push(["Tage in Blüte", tage(bluete.start, ende) + " Tage"]);
  zeilen.push(["Einträge", String(eintraege.length)]);
  const tAvg = schnitt("Temperatur");
  const fAvg = schnitt("Luftfeuchte");
  if (tAvg) zeilen.push(["Ø Temperatur", tAvg + " °C"]);
  if (fAvg) zeilen.push(["Ø Luftfeuchte", fAvg + " %"]);

  const daten = { titel: durchgang.name, zeilen };
  const vorschau = el("canvas", { class: "extras-vorschau" });

  async function fotoLadenAktuell() {
    if (gewaehlt < 0 || !fotos[gewaehlt]) return null;
    const raw = await bildLaden(gestaltungAnbindung.fotoUrl(fotos[gewaehlt].datei));
    const d = drehBild(raw, fotos[gewaehlt].drehung);
    if (!d.quelle) return d;
    const c = el("canvas");
    c.width = d.width; c.height = d.height;
    fotoZeichnen(c.getContext("2d"), d, { x: 0, y: 0, b: c.width, h: c.height });
    return c;
  }

  async function zeichnen() {
    const f = await fotoLadenAktuell();
    await steckbriefZeichnen(vorschau, 1200, daten, f);
  }

  const fotoSelect = el("select", { class: "auswahl" },
    el("option", { value: "-1", selected: gewaehlt === -1, text: "Kein Foto" }),
    ...fotos.map((f, i) => el("option", { value: String(i), selected: i === gewaehlt, text: "Foto " + (i + 1) + " (" + datumText(f.zeit, false) + ")" }))
  );
  fotoSelect.addEventListener("change", () => { gewaehlt = Number(fotoSelect.value); zeichnen(); });

  const hintergrund = el("div", { class: "dialog-grund" },
    el("div", { class: "glas dialog extras-dialog" },
      el("h2", { text: "Steckbrief: " + durchgang.name }),
      el("div", { class: "extras-raster" },
        vorschau,
        el("div", {},
          el("div", { class: "feld" }, el("label", { text: "Foto für den Steckbrief" }), fotoSelect),
          el("p", { class: "hilfe", text: "Das Format (Original, 16:9, 9:16) folgt der Einstellung unter „Gestaltung“." }),
          el("div", { class: "fussleiste" },
            el("button", {
              type: "button", class: "knopf haupt", text: "PNG teilen / speichern",
              onclick: async () => {
                const c = el("canvas");
                const f = await fotoLadenAktuell();
                await steckbriefZeichnen(c, bildGroesse(GESTALTUNG.bildgroesse)[2], daten, f);
                const bytes = await canvasZuPngBytes(c);
                c.width = c.height = 1;
                const res = await window.growApi.pngSpeichern("steckbrief_" + dateiTeil(durchgang.name) + ".png", bytes);
                if (!res.abgebrochen) meldung("Steckbrief bereitgestellt.");
              }
            }),
            el("button", { type: "button", class: "knopf leise", text: "Schließen", onclick: () => hintergrund.remove() })
          )
        )
      )
    )
  );
  document.body.append(hintergrund);
  zeichnen();
}

/* ---------- Einstellungen (Bereiche, Vorsatz, Logo 1 & Logo 2) ---------- */
async function einstellungenSeite() {
  const pfad = await window.growApi.datenOrdner();
  const bereichListe = el("div");

  function bereicheZeichnen() {
    bereichListe.replaceChildren(
      ...EINSTELLUNGEN.bereiche.map((b, i) => el("div", { class: "reihe feld" },
        el("input", { type: "text", value: b.name, oninput: (ev) => { b.name = ev.target.value; } }),
        EINSTELLUNGEN.bereiche.length > 1 ? el("button", {
          type: "button", class: "knopf klein gefahr", text: "Entfernen",
          onclick: () => { EINSTELLUNGEN.bereiche.splice(i, 1); bereicheZeichnen(); }
        }) : null
      ))
    );
  }
  bereicheZeichnen();

  function logoZeile(nr) {
    const datei = (EINSTELLUNGEN.logos && EINSTELLUNGEN.logos[nr]) || "";
    const inp = el("input", { type: "file", accept: "image/png,image/jpeg", hidden: true });
    inp.addEventListener("change", async () => {
      const f = inp.files && inp.files[0];
      if (!f) return;
      if (f.size > 2 * 1024 * 1024) return meldung("Logo ist größer als 2 MB.", true);
      const bytes = new Uint8Array(await f.arrayBuffer());
      const neu = await window.growApi.logoSpeichern(nr, f.name, bytes);
      if (datei) await window.growApi.logoLoeschen(datei);
      EINSTELLUNGEN.logos[nr] = neu;
      await dbSpeichern();
      await logosLaden();
      meldung("Logo " + nr + " gespeichert.");
      einstellungenSeite();
    });
    return el("div", { class: "reihe logo-platz" },
      el("strong", { text: "Logo " + nr }),
      datei ? el("img", { class: "logo-vorschau", src: window.growApi.logoUrl(datei), alt: "Logo " + nr }) : el("span", { class: "hilfe", text: "Kein Logo gewählt." }),
      inp,
      el("button", { type: "button", class: "knopf klein", text: "Logo wählen", onclick: () => inp.click() }),
      datei ? el("button", {
        type: "button", class: "knopf klein gefahr", text: "Entfernen",
        onclick: async () => {
          await window.growApi.logoLoeschen(datei);
          EINSTELLUNGEN.logos[nr] = "";
          await dbSpeichern();
          await logosLaden();
          einstellungenSeite();
        }
      }) : null
    );
  }

  inhalt.replaceChildren(
    el("h1", { text: "Einstellungen" }),
    el("div", { class: "glas feld" },
      el("h2", { text: "Gestaltung" }),
      el("a", { class: "knopf haupt", href: "#/gestaltung", text: "Gestaltung öffnen" })
    ),
    el("div", { class: "glas feld" },
      el("h2", { text: "Logos (Logo 1 und Logo 2)" }),
      logoZeile(1),
      logoZeile(2)
    ),
    el("div", { class: "glas feld" },
      el("h2", { text: "Bereiche & Texte" }),
      bereichListe,
      el("div", { class: "feld" },
        el("button", {
          type: "button", class: "knopf klein", text: "+ Bereich hinzufügen",
          onclick: () => {
            const n = EINSTELLUNGEN.bereiche.length + 1;
            EINSTELLUNGEN.bereiche.push({ schluessel: "bereich" + Date.now(), name: "Bereich " + n });
            bereicheZeichnen();
          }
        })
      ),
      el("div", { class: "feld" },
        el("label", { text: "Text vor dem Datum" }),
        el("input", { type: "text", value: EINSTELLUNGEN.vorsatz || "", oninput: (ev) => { EINSTELLUNGEN.vorsatz = ev.target.value; } })
      ),
      el("div", { class: "feld" },
        el("label", { text: "Standard-Sorte" }),
        el("input", { type: "text", value: EINSTELLUNGEN.standard_sorte || "", oninput: (ev) => { EINSTELLUNGEN.standard_sorte = ev.target.value; } })
      ),
      el("button", {
        type: "button", class: "knopf haupt", text: "Speichern",
        onclick: async () => {
          einstellungenAnwenden();
          await dbSpeichern();
          meldung("Einstellungen gespeichert.");
        }
      })
    ),
    el("div", { class: "glas feld" },
      el("h2", { text: "Sicherung" }),
      el("p", { class: "hilfe", text: pfad }),
      el("div", { class: "reihe feld" },
        el("button", {
          type: "button", class: "knopf haupt", text: "Sicherung speichern",
          onclick: async (ev) => {
            ev.target.disabled = true;
            try {
              const res = await window.growApi.sicherungErstellen();
              herunterladen(res.blob, "grow-sicherung_" + new Date().toISOString().slice(0, 10) + ".zip");
              meldung("Sicherung erstellt (" + res.anzahl + " Dateien).");
            } catch (err) {
              meldung("Sicherung fehlgeschlagen: " + err.message, true);
            } finally {
              ev.target.disabled = false;
            }
          }
        })
      ),
      el("div", { class: "reihe feld" },
        (() => {
          const inp = el("input", { type: "file", accept: ".zip,application/zip", hidden: true });
          inp.addEventListener("change", async () => {
            const f = inp.files && inp.files[0];
            if (!f) return;
            if (!confirm("Alle Einträge auf diesem Gerät werden durch die Sicherung ersetzt. Fortfahren?")) { inp.value = ""; return; }
            try {
              const n = await window.growApi.sicherungEinlesen(f);
              meldung("Sicherung eingelesen (" + n + " Dateien). Seite wird neu geladen.");
              setTimeout(() => location.reload(), 1200);
            } catch (err) {
              meldung("Einlesen fehlgeschlagen: " + err.message, true);
            }
          });
          return el("span", {}, inp, el("button", { type: "button", class: "knopf", text: "Sicherung einlesen", onclick: () => inp.click() }));
        })()
      )
    )
  );
}

/* ---------- Start ---------- */
(async function start() {
  DB = await window.growApi.datenLaden();
  einstellungenAnwenden();
  await gestaltungLaden();
  await logosLaden();
  await schriftenLaden();
  route();
})();
