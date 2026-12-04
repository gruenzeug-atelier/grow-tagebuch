"use strict";

/* Speicher im Browser (IndexedDB). Alles bleibt auf diesem Gerät. */
(function () {
  const DB_NAME = "grow-tagebuch";
  const MAX_KANTE = 2560;
  let dbPromise = null;
  const urls = new Map();

  function standardDaten() {
    const heute = new Date().toISOString().slice(0, 10);
    return {
      gestaltung: {
        stil: "dunkel", schrift: "normal", sprache: "de", rahmen: "schwarzgold", farbe: "#030303",
        breite: "schmal", fueller: "rahmen", logo: "ur", bildgroesse: "mittel", format: "original",
        leiste: "unten", logo_nr: "1", wz: "aus", wz_art: "logo", wz_pos: "ecke", wz_staerke: "zart", wz_text: ""
      },
      einstellungen: {
        bereiche: [{ schluessel: "bereich1", name: "Bereich 1" }],
        vorsatz: "", standard_sorte: "", logos: { 1: "", 2: "" }
      },
      durchgaenge: [{ id: 1, name: "Durchgang 1", aktuell: true, ernte: "", phasen: [{ name: "Wachstum", start: heute }] }],
      eintraege: [],
      naechsteId: 1
    };
  }

  function dbOeffnen() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((ok, fehler) => {
      const q = indexedDB.open(DB_NAME, 1);
      q.onupgradeneeded = () => {
        const d = q.result;
        d.createObjectStore("kv");
        d.createObjectStore("fotos");
        d.createObjectStore("logos");
      };
      q.onsuccess = () => ok(q.result);
      q.onerror = () => fehler(q.error || new Error("Speicher im Browser nicht verfügbar."));
    });
    return dbPromise;
  }

  function anfrage(store, modus, fn) {
    return dbOeffnen().then((d) => new Promise((ok, fehler) => {
      const tx = d.transaction(store, modus);
      const req = fn(tx.objectStore(store));
      tx.oncomplete = () => ok(req ? req.result : undefined);
      tx.onerror = () => fehler(tx.error);
      tx.onabort = () => fehler(tx.error || new Error("Speichern abgebrochen."));
    }));
  }

  const holen = (s, k) => anfrage(s, "readonly", (o) => o.get(k));
  const setzen = (s, k, v) => anfrage(s, "readwrite", (o) => o.put(v, k));
  const loeschen = (s, k) => anfrage(s, "readwrite", (o) => o.delete(k));
  const leeren = (s) => anfrage(s, "readwrite", (o) => o.clear());

  function alleEintraege(store) {
    return dbOeffnen().then((d) => new Promise((ok, fehler) => {
      const liste = [];
      const tx = d.transaction(store, "readonly");
      const c = tx.objectStore(store).openCursor();
      c.onsuccess = () => {
        const cur = c.result;
        if (cur) { liste.push([cur.key, cur.value]); cur.continue(); }
      };
      tx.oncomplete = () => ok(liste);
      tx.onerror = () => fehler(tx.error);
    }));
  }

  function urlMerken(art, name, blob) {
    const k = art + ":" + name;
    if (urls.has(k)) URL.revokeObjectURL(urls.get(k));
    urls.set(k, URL.createObjectURL(blob));
  }

  function urlVergessen(art, name) {
    const k = art + ":" + name;
    if (urls.has(k)) { URL.revokeObjectURL(urls.get(k)); urls.delete(k); }
  }

  async function urlsLaden() {
    for (const [art, store] of [["f", "fotos"], ["l", "logos"]]) {
      for (const [name, blob] of await alleEintraege(store)) urlMerken(art, name, blob);
    }
  }

  async function datenLaden() {
    try {
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    } catch (e) { /* egal */ }
    const def = standardDaten();
    let geladen = null;
    try { geladen = await holen("kv", "tagebuch"); } catch (e) { geladen = null; }
    await urlsLaden().catch(() => {});
    if (!geladen) { await setzen("kv", "tagebuch", def); return def; }
    return {
      ...def, ...geladen,
      gestaltung: { ...def.gestaltung, ...(geladen.gestaltung || {}) },
      einstellungen: {
        ...def.einstellungen, ...(geladen.einstellungen || {}),
        logos: { ...def.einstellungen.logos, ...((geladen.einstellungen && geladen.einstellungen.logos) || {}) }
      }
    };
  }

  async function datenSpeichern(daten) {
    await setzen("kv", "tagebuch", JSON.parse(JSON.stringify(daten)));
    return true;
  }

  async function datenOrdner() {
    return "Speicher dieses Browsers. Die Daten bleiben nur auf diesem Gerät. Bitte regelmäßig eine Sicherung machen.";
  }

  function dateiEndung(name, standard) {
    const m = /\.([a-z0-9]+)$/i.exec(String(name || ""));
    return m ? "." + m[1].toLowerCase() : standard;
  }

  async function verkleinern(bytes) {
    try {
      const bmp = await createImageBitmap(new Blob([bytes]));
      const lang = Math.max(bmp.width, bmp.height);
      if (lang <= MAX_KANTE) { bmp.close && bmp.close(); return null; }
      const f = MAX_KANTE / lang;
      const c = document.createElement("canvas");
      c.width = Math.round(bmp.width * f); c.height = Math.round(bmp.height * f);
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      bmp.close && bmp.close();
      const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.92));
      c.width = c.height = 1;
      return blob;
    } catch (e) {
      return null;
    }
  }

  async function fotoSpeichern(name, bytes) {
    let blob = await verkleinern(bytes);
    let ext = ".jpg";
    if (!blob) {
      ext = dateiEndung(name, ".jpg");
      const typ = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
      blob = new Blob([bytes], { type: typ });
    }
    const datei = Date.now() + "_" + Math.random().toString(36).slice(2, 8) + ext;
    await setzen("fotos", datei, blob);
    urlMerken("f", datei, blob);
    return datei;
  }

  async function fotoLoeschen(datei) {
    if (!datei) return true;
    await loeschen("fotos", datei);
    urlVergessen("f", datei);
    return true;
  }

  async function logoSpeichern(nr, name, bytes) {
    const platz = nr === 2 ? 2 : 1;
    const ext = dateiEndung(name, ".png");
    const datei = "logo_" + platz + "_" + Date.now() + ext;
    const blob = new Blob([bytes], { type: ext === ".png" ? "image/png" : "image/jpeg" });
    await setzen("logos", datei, blob);
    urlMerken("l", datei, blob);
    return datei;
  }

  async function logoLoeschen(datei) {
    if (!datei) return true;
    await loeschen("logos", datei);
    urlVergessen("l", datei);
    return true;
  }

  async function pngSpeichern(dateiname, bytes) {
    const name = String(dateiname || "grow.png").replace(/[^a-zA-Z0-9._-]/g, "_");
    const datei = new File([bytes], name, { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [datei] })) {
      try {
        await navigator.share({ files: [datei], title: name });
        return { abgebrochen: false, pfad: name };
      } catch (e) {
        if (e && e.name === "AbortError") return { abgebrochen: true };
        /* sonst: normaler Download */
      }
    }
    herunterladen(datei, name);
    return { abgebrochen: false, pfad: name };
  }

  function dateienWaehlen(optionen) {
    return new Promise((ok) => {
      const inp = document.createElement("input");
      inp.type = "file";
      inp.accept = "image/*";
      if (optionen.mehrere) inp.multiple = true;
      if (optionen.kamera) inp.setAttribute("capture", "environment");
      inp.style.display = "none";
      document.body.append(inp);
      let fertig = false;
      const ende = (liste) => { if (fertig) return; fertig = true; inp.remove(); ok(liste); };
      inp.addEventListener("change", () => ende(Array.from(inp.files || [])));
      inp.addEventListener("cancel", () => ende([]));
      inp.click();
    });
  }

  async function dateienSpeichern(dateien) {
    const namen = [];
    for (const f of dateien) {
      const bytes = new Uint8Array(await f.arrayBuffer());
      namen.push(await fotoSpeichern(f.name || "foto.jpg", bytes));
    }
    return namen;
  }

  async function fotoAusKamera() {
    const liste = await dateienWaehlen({ kamera: true });
    if (!liste.length) return null;
    return (await dateienSpeichern([liste[0]]))[0];
  }

  async function fotosAusGalerie(limit) {
    const liste = await dateienWaehlen({ mehrere: true });
    return dateienSpeichern(liste.slice(0, limit || 4));
  }

  /* ---------- Sicherung ---------- */
  async function sicherungErstellen() {
    const enc = new TextEncoder();
    const dateien = [{ name: "tagebuch.json", daten: enc.encode(JSON.stringify(await holen("kv", "tagebuch"), null, 2)) }];
    for (const [pfad, store] of [["fotos/", "fotos"], ["logos/", "logos"]]) {
      for (const [name, blob] of await alleEintraege(store)) {
        dateien.push({ name: pfad + name, daten: new Uint8Array(await blob.arrayBuffer()) });
      }
    }
    return { blob: zipErstellen(dateien), anzahl: dateien.length };
  }

  function zipLesen(bytes) {
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const dec = new TextDecoder();
    const ergebnis = [];
    let pos = 0;
    while (pos + 30 <= bytes.length && dv.getUint32(pos, true) === 0x04034b50) {
      const flags = dv.getUint16(pos + 6, true);
      const methode = dv.getUint16(pos + 8, true);
      const groesse = dv.getUint32(pos + 18, true);
      const nLen = dv.getUint16(pos + 26, true);
      const eLen = dv.getUint16(pos + 28, true);
      if (methode !== 0 || (flags & 8)) throw new Error("Das ist keine Sicherung aus diesem Programm.");
      const name = dec.decode(bytes.subarray(pos + 30, pos + 30 + nLen));
      const start = pos + 30 + nLen + eLen;
      ergebnis.push({ name, daten: bytes.subarray(start, start + groesse) });
      pos = start + groesse;
    }
    return ergebnis;
  }

  async function sicherungEinlesen(datei) {
    const eintraege = zipLesen(new Uint8Array(await datei.arrayBuffer()));
    const dbEintrag = eintraege.find((x) => x.name === "tagebuch.json");
    if (!dbEintrag) throw new Error("In der Datei fehlt tagebuch.json.");
    const daten = JSON.parse(new TextDecoder().decode(dbEintrag.daten));
    if (!daten || !Array.isArray(daten.eintraege)) throw new Error("tagebuch.json ist nicht lesbar.");
    await leeren("fotos"); await leeren("logos");
    for (const x of eintraege) {
      const m = /^(fotos|logos)\/([^/]+)$/.exec(x.name);
      if (!m) continue;
      const ext = dateiEndung(m[2], ".jpg");
      const typ = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
      await setzen(m[1], m[2], new Blob([x.daten], { type: typ }));
    }
    await setzen("kv", "tagebuch", daten);
    return eintraege.length;
  }

  window.growApi = {
    datenLaden, datenSpeichern, datenOrdner,
    fotoSpeichern, fotoLoeschen, logoSpeichern, logoLoeschen, pngSpeichern,
    fotoUrl: (d) => urls.get("f:" + d) || "",
    logoUrl: (d) => urls.get("l:" + d) || "",
    fotoAusKamera, fotosAusGalerie,
    sicherungErstellen, sicherungEinlesen
  };

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", () => { navigator.serviceWorker.register("sw.js").catch(() => {}); });
  }
})();
