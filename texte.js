/* Grow-Tagebuch – Sprache der Oberfläche (Deutsch oder Englisch). In allen Fassungen gleich.
   Deutsch ist die Grundsprache; t("deutscher Text") liefert bei Englisch die Übersetzung (fehlt sie: Deutsch).
   Bei Englisch übersetzt zusätzlich ein Beobachter alle Texte der Seite (Textknoten, placeholder, title, aria-label),
   damit app.js nicht jede Zeile einzeln übersetzen muss: erst EN (genauer Text), dann EN_MUSTER (Texte mit Zahlen/Namen). */
"use strict";
let SPRACHE = "de";

const EN = {
  // Kopf, Navigation, allgemein
  "Grow-Tagebuch": "Grow Diary", "+ Neuer Eintrag": "+ New entry", "Durchgänge": "Grow runs", "Einstellungen": "Settings",
  "Abmelden": "Log out", "Anmelden": "Log in", "Passwort": "Password", "Lädt …": "Loading …", "Abbrechen": "Cancel",
  "Speichern": "Save", "Speichert …": "Saving …", "Schließen": "Close", "Löschen": "Delete", "Ändern": "Edit",
  "Entfernen": "Remove", "Übernehmen": "Apply", "Anlegen": "Create", "Vorschau": "Preview", "Beispiel": "Example",
  "Fehler": "Error", "nicht angemeldet": "not logged in", "nicht gefunden": "not found",
  // Übersicht
  "Alle": "All", "Alles": "All", "Nur Einträge": "Entries only", "Nur Collagen": "Collages only", "Art": "Type",
  "Bereich": "Area", "Bereiche": "Areas", "Individuell": "Individual", "Durchgang": "Grow run", "Durchgang wählen": "Choose grow run",
  "Ohne Phase": "No phase", "Collage": "Collage", "Eintrag": "Entry", "Einträge": "entries", "Collagen": "collages",
  "Keine Einträge für diesen Filter.": "No entries for this filter.",
  "Noch keine Einträge in diesem Durchgang.": "No entries in this grow run yet.",
  "Noch keine Einträge mit Bereich „Individuell“.": "No entries with area “Individual” yet.",
  "Einträge mit eigenem Bereich – gehören zu keinem Durchgang, ohne Phase und Grow-Woche.":
    "Entries with their own area – not part of a grow run, no phase or grow week.",
  "Alle Bilder als ZIP": "All pictures as ZIP", "ZIP erstellt": "ZIP created", "ZIP fehlgeschlagen": "ZIP failed",
  "Bild": "Picture", "Bilder": "pictures", "von": "of", "Bildgröße": "Picture size",
  // Ansicht
  "Als Bild speichern": "Save as picture", "Herunterladen": "Download", "Bild in voller Größe ansehen": "View picture in full size",
  "Klicken: Bild in voller Größe ansehen": "Click: view picture in full size", "Bild wird erzeugt …": "Creating picture …",
  "Bild mit Rahmen in voller Größe": "Framed picture in full size", "Ganz zeigen": "Fit to window", "1:1 zeigen": "Show 1:1",
  "Wird gespeichert …": "Saving …", "Zurück zur Übersicht": "Back to overview", "Größe des Bildes": "Picture size",
  "Bereich Individuell (ohne Durchgang)": "Area Individual (no grow run)", "Pixel": "pixels",
  "Bild konnte nicht erzeugt werden (zu groß für diesen Browser?)": "Picture could not be created (too large for this browser?)",
  "Bild zu groß für diesen Browser": "Picture too large for this browser", "Bild konnte nicht geladen werden": "Picture could not be loaded",
  // Editor
  "Neuer Eintrag": "New entry", "Neue Collage": "New collage", "Eintrag ändern": "Edit entry", "Collage ändern": "Edit collage",
  "Was möchtest du machen?": "What would you like to do?", "Bilder einfügen": "Insert pictures", "Collage erstellen": "Create collage",
  "normaler Eintrag, 1 bis 4 Fotos": "normal entry, 1 to 4 photos", "2 bis 8 Fotos": "2 to 8 photos",
  "1. Sorte, Datum und Bereich": "1. Strain, date and area", "Sorte": "Strain", "freiwillig": "optional",
  "Datum und Uhrzeit": "Date and time", "Eigener Name des Bereichs": "Own name of the area", "z. B. Garten": "e.g. garden",
  "Titel der Collage (erscheint in der Leiste)": "Collage title (shown in the caption)", "z. B. Blüte Woche 2": "e.g. flowering week 2",
  "2. Fotos (1 bis 4)": "2. Photos (1 to 4)", "2. Collage: Fotos, Anzahl und Anordnung": "2. Collage: photos, number and layout",
  "Fotos hinzufügen": "Add photos", "Aus Einträgen wählen": "Choose from entries", "Fotos werden geladen …": "Loading photos …",
  "Höchstens 4 Fotos": "At most 4 photos", "Höchstens 8 Fotos": "At most 8 photos", "Höchstens 4 Fotos.": "At most 4 photos.",
  "Eine Collage hat höchstens 8 Fotos.": "A collage has at most 8 photos.",
  "Anzahl der Fotos (wächst beim Hinzufügen automatisch mit)": "Number of photos (grows automatically when adding)",
  "Format": "Format", "Anordnung": "Layout", "Hochformat 4:5": "Portrait 4:5", "Quadrat": "Square", "Querformat 16:9": "Landscape 16:9",
  "Automatisch": "Automatic", "ein Feld": "one field", "nebeneinander": "side by side", "untereinander": "stacked",
  "3 nebeneinander": "3 side by side", "3 untereinander": "3 stacked", "4 nebeneinander": "4 side by side", "4 untereinander": "4 stacked",
  "1 groß links + 2": "1 large left + 2", "1 groß rechts + 2": "1 large right + 2", "1 groß oben + 2": "1 large top + 2",
  "1 groß unten + 2": "1 large bottom + 2", "1 groß links + 3": "1 large left + 3", "1 groß oben + 3": "1 large top + 3",
  "1 groß links + 4": "1 large left + 4", "1 groß oben + 4": "1 large top + 4", "1 groß + 5": "1 large + 5", "1 groß + 6": "1 large + 6",
  "1 groß + 7": "1 large + 7",
  "↻ Drehen": "↻ Rotate", "Um 90° drehen": "Rotate by 90°", "◀ Nach vorn": "◀ Move forward", "Tauschen mit Platz …": "Swap with slot …",
  "Fotos hinzufügen füllt freie Plätze der Reihe nach": "Add photos fills free slots in order",
  "Die Felder richten sich nach den Fotos: jedes Foto wird ganz gezeigt, nichts wird abgeschnitten. Fotos auch per Ziehen ins Fenster.":
    "The fields adapt to the photos: every photo is shown completely, nothing is cut off. Photos can also be dragged into the window.",
  "2 bis 8 Fotos. Die Felder richten sich nach den Fotos: jedes Foto wird ganz gezeigt, nichts wird abgeschnitten. Das Format ist die Form des Gesamtbilds; was nicht gefüllt wird, bleibt in Rahmenfarbe. Plätze tauschen: in der Vorschau ein Foto auf einen anderen Platz ziehen oder unten „Tauschen mit Platz …“ wählen. Die Nummern erscheinen nicht im fertigen Bild. Fotos auch per Ziehen ins Fenster.":
    "2 to 8 photos. The fields adapt to the photos: every photo is shown completely, nothing is cut off. The format is the shape of the whole picture; what is not filled shows the gap fill. Swap slots: drag a photo onto another slot in the preview or choose “Swap with slot …” below. The numbers do not appear in the finished picture. Photos can also be dragged into the window.",
  "Fotos aus Einträgen wählen": "Choose photos from entries", "Noch keine Einträge mit Fotos.": "No entries with photos yet.",
  "Foto konnte nicht geladen werden.": "Photo could not be loaded.",
  "„Bilder einfügen“ erlaubt höchstens 4 Fotos – erst Fotos entfernen.": "“Insert pictures” allows at most 4 photos – remove photos first.",
  "3. Temperatur und Luftfeuchte": "3. Temperature and humidity", "Temperatur": "Temperature", "Luftfeuchte": "Humidity",
  "Temperatur anzeigen": "Show temperature", "Luftfeuchte anzeigen": "Show humidity", "Temperatur in °C": "Temperature in °C",
  "Luftfeuchte in %": "Humidity in %", "leer lassen = keine Angabe": "leave empty = no value", "Luftfeuchte (0 bis 100)": "Humidity (0 to 100)",
  "Temperatur (−50 bis 80)": "Temperature (−50 to 80)",
  "Werte aus Home Assistant holen": "Get values from Home Assistant", "Werte neu holen": "Get values again",
  "Werte werden aus Home Assistant geholt …": "Getting values from Home Assistant …", "Werte werden abgefragt …": "Querying values …",
  "aus HA": "from HA", "von Hand": "by hand", "Gespeicherte Werte.": "Saved values.", "Keine Werte gespeichert.": "No values saved.",
  "Ausgeblendete Werte erscheinen nicht in Ansicht, Vorschau, Übersicht und Bild. Gespeichert bleiben sie trotzdem.":
    "Hidden values do not appear in view, preview, overview and picture. They remain saved.",
  "Bei „Individuell“ werden keine Werte geholt. Temperatur und Luftfeuchte hier von Hand eintragen oder leer lassen.":
    "For “Individual” no values are fetched. Enter temperature and humidity by hand or leave empty.",
  "Für diesen Bereich ist kein Sensor gewählt (Einstellungen). Werte von Hand eintragen oder leer lassen.":
    "No sensor chosen for this area (settings). Enter values by hand or leave empty.",
  "Die Werte werden einmal aus Home Assistant geholt (Zeitpunkt des Eintrags) und fest mit dem Eintrag gespeichert. Hier korrigierbar; leer = keine Angabe.":
    "The values are fetched once from Home Assistant (time of the entry) and saved with the entry. Correct them here; empty = no value.",
  "Werte von Hand eintragen, ändern oder leer lassen. Gespeicherte Werte werden nie mehr aus Home Assistant nachgeladen.":
    "Enter, change or clear values by hand. Saved values are never reloaded from Home Assistant.",
  "Weitere Werte (Gießmenge, Drain, Waage, Boden) werden mitgespeichert, aber nicht angezeigt.":
    "Further values (water, drain, scale, soil) are saved but not shown.",
  "Temperatur oder Luftfeuchte ungültig – Zahl eintragen oder leer lassen.": "Temperature or humidity invalid – enter a number or leave empty.",
  "4. Freiwillig": "4. Optional", "Pflanzengröße in cm": "Plant height in cm", "z. B. 85": "e.g. 85", "Text": "Text",
  "Kurze Notiz (freiwillig)": "Short note (optional)", "Bitte mindestens ein Foto hinzufügen.": "Please add at least one photo.",
  "Eintrag gespeichert.": "Entry saved.", "Collage gespeichert.": "Collage saved.",
  // Leiste im Bild
  "So": "Sun", "Mo": "Mon", "Di": "Tue", "Mi": "Wed", "Do": "Thu", "Fr": "Fri", "Sa": "Sat", "Tag": "Day", "Größe": "Height",
  // Durchgänge
  "Phasen": "Phases", "Name": "Name", "Name der Phase": "Name of the phase", "Beginn": "Start", "+ Phase hinzufügen": "+ Add phase",
  "Neuer Durchgang": "New grow run", "Durchgang gespeichert.": "Grow run saved.", "Zum aktuellen Durchgang machen": "Make current grow run",
  "Erntedatum (abschließen; leer = läuft noch)": "Harvest date (close; empty = still running)", "Nicht der aktuelle Durchgang.": "Not the current grow run.",
  "Keine Durchgänge gefunden.": "No grow runs found.", "Bitte einen Namen eintragen.": "Please enter a name.",
  "Bitte einen Namen für den neuen Durchgang eintragen.": "Please enter a name for the new grow run.",
  "Jede Phase braucht ein Beginn-Datum.": "Every phase needs a start date.", "z. B. Frühjahr": "e.g. spring",
  "Neuer Durchgang angelegt – er ist jetzt der aktuelle.": "New grow run created – it is now the current one.",
  "Das ist der aktuelle Durchgang: neue Einträge (außer „Individuell“) gehören automatisch dazu.":
    "This is the current grow run: new entries (except “Individual”) belong to it automatically.",
  "Er ist abgeschlossen, bleibt aber aktuell, bis ein anderer zum aktuellen gemacht wird.":
    "It is closed but stays current until another one is made current.",
  "Die Kalenderwoche, in der eine Phase beginnt, ist deren Woche 1.": "The calendar week in which a phase starts is its week 1.",
  "Jede Phase gilt ab ihrem Beginn bis zum Beginn der nächsten. Der Tag zählt ab 1 (Beginn = Tag 1). Die Kalenderwoche, in der eine Phase beginnt, ist deren Woche 1.":
    "Each phase lasts from its start to the start of the next. Days count from 1 (start = day 1). The calendar week in which a phase starts is its week 1.",
  "Wird sofort der aktuelle Durchgang und startet mit der Phase „Wachstum“ ab heute (danach oben änderbar).":
    "Becomes the current grow run right away and starts with the phase “Wachstum” (growth) from today (can be changed above).",
  // Einstellungen (Add-on)
  "Gestaltung": "Design", "Gestaltung öffnen": "Open design", "Stil, Schriftgröße, Rahmen, Farben, Logo-Ecke und Bildgröße.":
    "Style, font size, frame, colours, logo corner and picture size.",
  "◀ Zurück zu den Einstellungen": "◀ Back to settings", "Name des Bereichs": "Name of the area", "Bereich 1": "Area 1",
  "Temperatur-Sensor": "Temperature sensor", "Feuchte-Sensor": "Humidity sensor", "– kein Sensor –": "– no sensor –",
  "noch keine Einträge": "no entries yet", "Bereich entfernen": "Remove area", "+ Bereich hinzufügen": "+ Add area",
  "Jeder Bereich braucht einen Namen.": "Every area needs a name.", "Einstellungen gespeichert.": "Settings saved.",
  "Bis zu 6 Bereiche (z. B. Räume oder Growboxen). Je Bereich kann ein Temperatur- und ein Feuchte-Sensor aus Home Assistant gewählt werden. Ihre Werte werden bei neuen Einträgen einmal geholt und fest gespeichert.":
    "Up to 6 areas (e.g. rooms or grow boxes). Per area a temperature and a humidity sensor from Home Assistant can be chosen. Their values are fetched once for new entries and saved.",
  "Text vor dem Datum": "Text before the date", "leer = kein Text": "empty = no text",
  "Erscheint klein vor Datum und Uhrzeit in der Leiste der Bilder. Leer lassen, wenn nicht gewünscht.":
    "Appears small before date and time in the caption of the pictures. Leave empty if not wanted.",
  "speichert Bereiche und Text": "saves areas and text", "Logo": "Logo", "Kein Logo gewählt.": "No logo chosen.",
  "Logo wählen": "Choose logo", "Anderes Logo wählen": "Choose another logo", "Logo entfernen": "Remove logo",
  "Logo gespeichert.": "Logo saved.", "Logo entfernt.": "Logo removed.", "Logo bitte als PNG oder JPG.": "Logo please as PNG or JPG.",
  "Logo ist größer als 2 MB.": "Logo is larger than 2 MB.",
  "Eigenes Logo (PNG oder JPG, höchstens 2 MB). Es erscheint klein unten rechts auf jedem Bild. Wird sofort gespeichert.":
    "Own logo (PNG or JPG, at most 2 MB). It appears small on every picture (corner: see Design). Saved immediately.",
  "Ablage der fertigen Bilder": "Storage of the finished pictures",
  // Gestaltung
  "Stil der Oberfläche": "Interface style", "Dunkel": "Dark", "Hell": "Light", "Richtet sich nach Home Assistant, sonst nach dem Browser.":
    "Follows Home Assistant, otherwise the browser.", "Dunkler Hintergrund, Blau und Orange.": "Dark background, blue and orange.",
  "Hellgrauer Hintergrund, dunkle Schrift.": "Light grey background, dark text.", "Schriftgröße": "Font size", "Normal": "Normal",
  "Groß": "Large", "Sehr groß": "Very large", "Gilt für die Bedienung. Die fertigen Bilder bleiben gleich.":
    "Applies to the interface. The finished pictures stay the same.",
  "Rahmen": "Frame", "Schlicht": "Simple", "Passepartout": "Passe-partout", "Galerie dunkel": "Dark gallery",
  "Schmaler Rand in der Rahmenfarbe, feine Linie, Leiste unten.": "Narrow border in the frame colour, fine line, caption below.",
  "Breiter heller Rand wie ein Galeriebild, außen eine dünne dunkle Linie, Text klein darunter.":
    "Wide light border like a gallery print, thin dark outer line, small text below.",
  "Anthrazit, feine goldene Linie um die Fotos, Text klein und elegant.": "Anthracite, fine golden line around the photos, small elegant text.",
  "Rahmenfarbe": "Frame colour", "Sechs feste Farben oder eine eigene. Grüntöne sind nicht möglich.":
    "Six fixed colours or your own. Green tones are not possible.", "Eigene Farbe": "Own colour",
  "Dunkelblau": "Dark blue", "Schwarz": "Black", "Anthrazit": "Anthracite", "Hellgrau": "Light grey", "Creme": "Cream", "Weiß": "White",
  "Rahmenbreite": "Frame width", "Schmal": "Narrow", "Mittel": "Medium", "Breit": "Wide",
  "Lückenfüller": "Gap fill", "Füllt die Fläche, die bei Collagen neben den Fotos frei bleibt.":
    "Fills the area that stays free next to the photos in collages.",
  "In welcher Ecke des Fotoblocks das Logo steht.": "Corner of the photo block where the logo is placed.",
  "Oben links": "Top left", "Oben rechts": "Top right", "Unten links": "Bottom left", "Unten rechts": "Bottom right",
  "Größe der fertigen Bilder": "Size of the finished pictures", "Klein": "Small",
  "Gemessen an der langen Seite. Rahmen, Leiste, Schrift und Logo wachsen mit. Gespeichert wird als JPG; die Original-Fotos bleiben unverändert. Beim Speichern lässt sich die Größe für ein einzelnes Bild noch ändern.":
    "Measured on the long side. Frame, caption, text and logo scale along. Saved as JPG; the original photos stay unchanged. When saving, the size can still be changed for a single picture.",
  "Für Forum, Messenger und Handy. Kleine Datei.": "For forums, messengers and phones. Small file.",
  "Full HD. Für Bildschirm und die meisten Webseiten.": "Full HD. For screens and most websites.",
  "4K. Zum Ausdrucken oder starken Vergrößern. Große Datei.": "4K. For printing or strong enlargement. Large file.",
  "Alles wird sofort gespeichert und gilt für alle Einträge.": "Everything is saved immediately and applies to all entries.",
  "Grüntöne sind als Rahmenfarbe nicht möglich": "Green tones are not possible as frame colour",
};
/* Zusammengesetzte Texte (mit Zahlen oder Namen) */
const EN_MUSTER = [
  [/^(\d+) Fotos?$/, (_, n) => n + (n === "1" ? " photo" : " photos")],
  [/^(\d+) (Eintrag|Einträge)$/, (_, n) => n + (n === "1" ? " entry" : " entries")],
  [/^· (\d+) Fotos?$/, (_, n) => "· " + n + (n === "1" ? " photo" : " photos")],
  [/^(\d+) Collagen?$/, (_, n) => n + (n === "1" ? " collage" : " collages")],
  [/^Foto (\d+)$/, "Photo $1"], [/^Platz (\d+)$/, "Slot $1"], [/^Platz (\d+) – leer$/, "Slot $1 – empty"],
  [/^Platz (\d+) tauschen mit$/, "Swap slot $1 with"],
  [/^(.*) Woche (\d+)$/, "$1 week $2"], [/^KW (\d+) \((.*)\)$/, "CW $1 ($2)"],
  [/^(.*) \(aktuell\)$/, "$1 (current)"], [/^Ernte (.*)$/, "Harvest $1"],
  [/^(Collage|Eintrag) vom (.*) wirklich löschen\? Die Fotos werden mit gelöscht\.$/,
    (_, a, d) => "Really delete " + (a === "Collage" ? "collage" : "entry") + " of " + d + "? The photos are deleted too."],
  [/^(Collage|Eintrag) gelöscht\.$/, (_, a) => (a === "Collage" ? "Collage" : "Entry") + " deleted."],
  [/^Die Collage braucht (\d+) Fotos – (\d+) Plätze sind noch leer\.$/, "The collage needs $1 photos – $2 slots are still empty."],
  [/^Es sind (\d+) Fotos geladen – für (\d+) Plätze erst Fotos entfernen\.$/, "$1 photos are loaded – remove photos first for $2 slots."],
  [/^Nur (\d+) von (\d+) Fotos übernommen – (.*)$/, (_, a, b, r) => "Only " + a + " of " + b + " photos taken – " + uebersetzen(r)],
  [/^eine Collage hat höchstens 8 Fotos\.$/, "a collage has at most 8 photos."], [/^höchstens 4 Fotos\.$/, "at most 4 photos."],
  [/^Höchstens (\d+) Fotos – so viele Plätze sind frei\.$/, "At most $1 photos – that many slots are free."],
  [/^(\d+) von höchstens (\d+) Fotos gewählt\. Reihenfolge = Reihenfolge der freien Plätze\.$/,
    "$1 of at most $2 photos chosen. Order = order of the free slots."],
  [/^Zu viele große neue Fotos auf einmal \((\d+) MB\)\. Bitte erst mit weniger neuen Fotos speichern und dann ergänzen\.$/,
    "Too many large new photos at once ($1 MB). Please save with fewer new photos first and add the rest afterwards."],
  [/^Foto „(.*)“ konnte nicht gelesen werden \(HEIC wird nicht unterstützt\)\.$/, "Photo “$1” could not be read (HEIC is not supported)."],
  [/^„(.*)“ ist jetzt der aktuelle Durchgang\.$/, "“$1” is now the current grow run."],
  [/^(.*): Werte zum (.*) geholt\.$/, "$1: values for $2 fetched."],
  [/^Temperatur in (.*)$/, "Temperature in $1"],
  [/^z\. B\. (.*) – Frühjahr (\d{4})$/, "e.g. $1 – spring $2"],
  [/^Das ist der aktuelle Durchgang: neue Einträge \((.*)\) gehören automatisch dazu\.(.*)$/,
    (_, wer, rest) => "This is the current grow run: new entries (" + wer + ") belong to it automatically." + (rest ? " " + uebersetzen(rest.trim()) : "")],
  [/^„Als Bild speichern“ legt die Bilder hier ab: (.*)\. Ändern lässt sich das im Add-on unter „Konfiguration“\.$/,
    "“Save as picture” stores the pictures here: $1. This can be changed in the add-on under “Configuration”."],
];
/* Anfänge mit Doppelpunkt: Anfang übersetzen, Rest (Name, Fehlertext) bleibt bzw. wird einzeln übersetzt */
const EN_ANFANG = {
  "Fehler: ": "Error: ", "Gespeichert: ": "Saved: ", "Gespeichert auf Server: ": "Saved on server: ",
  "Speichern fehlgeschlagen: ": "Saving failed: ", "Speichern auf Server fehlgeschlagen: ": "Saving on server failed: ",
  "Herunterladen fehlgeschlagen: ": "Download failed: ", "Bild konnte nicht erzeugt werden: ": "Picture could not be created: ",
  "Gespeichert, aber Vorschaubild fehlt: ": "Saved, but preview image missing: ", "Durchgang: ": "Grow run: ",
  "Sensorliste nicht verfügbar: ": "Sensor list not available: ", "Logo: ": "Logo: ", "Bildgröße: ": "Picture size: ",
  "ZIP erstellt: ": "ZIP created: ", "ZIP fehlgeschlagen: ": "ZIP failed: ",
  "Bitte eine Zahl eintragen oder leer lassen: ": "Please enter a number or leave empty: ",
};

function t(text) {
  if (SPRACHE !== "en" || text == null) return text;
  return uebersetzen(String(text));
}

function uebersetzen(s) {
  if (Object.prototype.hasOwnProperty.call(EN, s)) return EN[s];
  const k = s.trim();
  if (!k) return s;
  if (k !== s) { const u = uebersetzen(k); return u === k ? s : s.replace(k, u); }
  for (const [muster, ersatz] of EN_MUSTER) {
    if (muster.test(k)) return k.replace(muster, ersatz);
  }
  for (const [anfang, en] of Object.entries(EN_ANFANG)) {
    if (k.startsWith(anfang)) return en + k.slice(anfang.length).split(", ").map(uebersetzen).join(", ");
  }
  // Teile mit Mittelpunkt einzeln übersetzen (z. B. "Mo, 30.11.2026 · 3 Fotos · Automatisch")
  if (k.includes(" · ")) {
    const teile = k.split(" · ");
    const neu = teile.map(uebersetzen);
    if (neu.some((x, i) => x !== teile[i])) return neu.join(" · ");
  }
  // Datum mit Uhr: "Mo, 30.11.2026 · 14:30 Uhr" (Wochentag und "Uhr")
  const d = /^(So|Mo|Di|Mi|Do|Fr|Sa), (\d\d\.\d\d\.\d{4})(.*)$/.exec(k);
  if (d) return EN[d[1]] + ", " + d[2] + d[3].replace(/ Uhr$/, "");
  const u = /^(\d\d:\d\d) Uhr$/.exec(k);
  if (u) return u[1];
  return s;
}

/* ---------- Beobachter: übersetzt die Seite bei Englisch ---------- */
const UEBERSETZT = new WeakMap();
function knotenUebersetzen(n) {
  if (n.nodeType === 3) {
    const alt = n.nodeValue;
    if (!alt || !/[A-Za-zÄÖÜäöüß]/.test(alt) || UEBERSETZT.get(n) === alt) return;
    const neu = uebersetzen(alt);
    UEBERSETZT.set(n, neu);
    if (neu !== alt) n.nodeValue = neu;
    return;
  }
  if (n.nodeType !== 1 || n.tagName === "SCRIPT" || n.tagName === "STYLE" || n.tagName === "TEXTAREA") return;
  for (const a of ["placeholder", "title", "aria-label"]) {
    const v = n.getAttribute(a);
    if (v) { const neu = uebersetzen(v); if (neu !== v) n.setAttribute(a, neu); }
  }
  if (n.tagName === "INPUT" && (n.type === "submit" || n.type === "button") && n.value) n.value = uebersetzen(n.value);
  for (const k of n.childNodes) knotenUebersetzen(k);
}
let beobachter = null;
function spracheSetzen(code) {
  const neu = String(code || "de").toLowerCase().startsWith("en") ? "en" : "de";
  document.documentElement.lang = neu;
  if (neu === SPRACHE) return;
  SPRACHE = neu;
  if (neu === "en") {
    knotenUebersetzen(document.body);
    if (!beobachter) {
      beobachter = new MutationObserver((liste) => {
        if (SPRACHE !== "en") return;
        for (const m of liste) {
          if (m.type === "characterData") knotenUebersetzen(m.target);
          else if (m.type === "attributes") knotenUebersetzen(m.target);
          else m.addedNodes.forEach(knotenUebersetzen);
        }
      });
      beobachter.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true,
        attributeFilter: ["placeholder", "title", "aria-label"] });
    }
  }
}
/* Rückfragen (confirm) ebenfalls übersetzen */
const confirmOriginal = window.confirm.bind(window);
window.confirm = (text) => confirmOriginal(t(text));
