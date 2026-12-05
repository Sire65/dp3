import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root=path.resolve(import.meta.dirname,'..');
const {version,build,stage}=JSON.parse(await readFile(path.join(root,'release-version.json'),'utf8'));
const allowed=new Set(['.html','.js','.css','.webmanifest','.svg','.png','.webp','.xlsx','.docx','.gz','.wav']);
const excluded=new Set(['service-worker.js','pilot-sw.js','pilot2/sw.js','pilot-mobile/sw.js']);
const canonicalTextExtensions=new Set(['.html','.js','.css','.webmanifest','.svg']);
function canonicalData(relative,data){return canonicalTextExtensions.has(path.extname(relative).toLowerCase())?Buffer.from(data.toString('utf8').replace(/\r\n?/g,'\n'),'utf8'):data;}

async function walk(dir=''){
  const entries=await readdir(path.join(root,dir),{withFileTypes:true});
  const out=[];
  for(const entry of entries){
    const rel=path.posix.join(dir.replaceAll('\\','/'),entry.name);
    if(entry.isDirectory()){
      if(['tools','tmp','output','.git','node_modules','.chrome-dump-test'].includes(entry.name)||entry.name.includes('-backup-build'))continue;
      out.push(...await walk(rel));
    }else if(allowed.has(path.extname(entry.name).toLowerCase())&&!excluded.has(rel))out.push(rel);
  }
  return out;
}

const paths=(await walk()).sort((a,b)=>a.localeCompare(b,'en'));
const files=[];
let totalRuntimeBytes=0;
for(const relative of paths){
  const raw=await readFile(path.join(root,...relative.split('/')));
  const data=canonicalData(relative,raw);
  const runtime=!relative.startsWith('pilot-mobile/');
  if(runtime)totalRuntimeBytes+=data.byteLength;
  files.push({
    path:relative,
    installPath:relative,
    bytes:data.byteLength,
    sha256:createHash('sha256').update(data).digest('hex'),
    runtime,
    ...(relative==='index.html'||relative.endsWith('.html')?{forceRefresh:true}:{})
  });
}

const manifest={
  schema:'KC_DP_UPDATE_MANIFEST_V1',app:'KC DP2',version,build,stage,
  cacheName:`kc-dp-release-${version}-b${build}`,
  releaseNotes:[
    'Build 340 RC: Kontoauszug in der Club App (KICC-F-115 / DP2-F-KONTO-02): DP2 veröffentlicht im Auto-Sync zusätzlich die Tageszeilen seines Kontoauszugs je Person (Wunsch, Soll, Ist geprüft, Ist aus Buchungen, Hinweise, Marker), nur bei Änderung. Der „🧾 Kontoauszug“ der Club App zeigt damit denselben Aufbau und dieselben Zahlen. Keine Gründe als Freitext, keine Stimmung. Keine Änderung an Planungsdaten.',
    'Build 339 RC: Teil-Übernahme aus der Tauschbörse der Club App (KC-DP-CLUB-TAUSCH-TEIL): Übernimmt jemand nur einen Teil eines Dienstes, teilt DP2 den Dienst nach der Bestätigung – das übernommene Stück bekommt das übernehmende Mitglied, der Rest bleibt beim Abgeber. In der Tauschbörse steht „✂️ Teil“.',
    'Build 336 RC: Tausch der Club App direkt in DP2 bestätigen oder ablehnen (KC-DP-CLUB-TAUSCH-ENTSCHEIDEN): ✅ Bestätigen / ✖ Ablehnen im Dialog „🔁 Tauschbörse der Club App“; bestätigte Tausche stehen sofort im Sollplan, die Club App meldet es allen. Neue Buildnummer, weil Build 335 und dieser Stand gleichzeitig veröffentlicht wurden.',
    'Build 335 RC: Tauschbörse der Club App im Dienstplan (KC-DP-CLUB-TAUSCH): bestätigte Übergaben schreibt DP2 im Auto-Sync selbst in den Sollplan (Dienst geht auf das übernehmende Mitglied, genau einmal je Angebot, Konflikte bleiben unverändert). Planer sehen unter Soll → Menü offene und übernommene Angebote. Bestätigt wird weiter in der Club App. Neu: Bestätigen und Ablehnen direkt im Dialog (KC-DP-CLUB-TAUSCH-ENTSCHEIDEN, kc_dp_dienst_tausch_entscheiden) – bestätigte Tausche stehen sofort im Sollplan, die Club App meldet es allen.',
    'Build 327 RC: Unvollständige Sollplan-Übernahmen bleiben sichtbar offen. Keine falsche Vollquittung; erneute Prüfung ohne Dubletten. Persönliche Einsatzgrenzen bleiben wirksam.',
    'Build 326 RC: Kontoauszug für die Club App (KICC-F-113): DP2 veröffentlicht im Auto-Sync die gezählten Ist-Zeilen je Person (gleiche Rechnung wie der Kontoauszug), nur bei Änderung. Die Club App zeigt sie in „Mein Stundenkonto“ als bestätigt.',
    'Build 325 RC: Zeit aus der Erstattung (KICC-F-112): Mitglieder reichen in der Club-App mit Fahrtkosten oder Einkauf auch ihre Zeit ein. Sie ist ohne Freigabe bestätigt; DP2 bucht sie im Auto-Sync automatisch als Ist ins Stundenkonto und nimmt sie zurück, wenn der Kassenwart den Antrag ablehnt. Planer: Reiter „Automatisch (Erstattung)“, Rücknahme nur mit Grund. Neu: Sondereinsatz „Ständig (jeder Tag)“, z. B. Besorgungen & Fahrten.',
    'Build 324 RC: Bereitschaft aus der Club-App übernehmen (KC-DP-SOLL-BEREITSCHAFT): die Sollplan-Übergabe trägt die Bereitschaft mit; sie wird als Bereitschaft eingetragen, nie als Dienst und nicht an die Kasse. Gleicher Schutz wie bei Diensten. Gelöschte Bereitschaften zählen nicht mehr als Überschneidung.',
    'Build 323 RC: Neuer Dienstplan-Druck mit neun Ausgaben, Filtern, Einzelplan, Bereitschaft separat und kompakten Vektor-PDFs. Keine Änderung an Planungsdaten.',
    'Build 322 RC: Sichere Sollplan-Übernahme – fehlerhafte Übergaben löschen keine Dienste; Änderungen nach der Vorschau verlangen einen neuen Vergleich.',
    'Build 321 RC: Sollplan aus der Club-App übernehmen (KC-DP-SOLL-UEBERGABE): Vorschau mit neu, geändert, entfällt und unverändert; in DP2 geänderte Dienste bleiben, bis der Planer anders wählt. Nichts ändert sich ohne „Übernehmen“.',
    'Build 310 RC: Planungsstände werden gepackt gespeichert (deutlich kleiner) und schnelle Änderungsfolgen zu einer Speicherung gebündelt. Ältere Fassungen bleiben lesbar.',
    'Build 308 RC: Abschluss des Istplans je Tag an die Club App melden (istStatus/istClosedAt in den veröffentlichten Tagen). Nach Abschluss fragt die Club App nicht mehr nach Ist-Zeiten; Wiederöffnen gibt die Tage wieder frei.',
    'Build 307 RC: Ist-Rückmeldung nach dem Dienst aus der Club App: „passt“ zählt sofort, Abweichungen ab 15 Minuten und „nicht da“ bestätigt der Planer. Kasse und Stempeluhr haben Vorrang. Kontoauszug zeigt bestätigt, geändert, wartet, nicht da, abgelehnt und keine Antwort. Auswertung Stimmung & Besetzung.',
    'Build 306 RC: Schreibfreigabe in Supabase von der täglichen Sicherungsauswahl trennen. Ehemalige Testpersonen nicht erneut laden; echte Wünsche und Bedarfswerte erhalten.',
    'Build 305 RC: Gelöschte Alteinträge blockieren den zentralen Mitgliederabgleich und damit den Club-App-Import nicht mehr. Aktive unbekannte Personen bleiben geschützt; Daten unverändert erhalten.',
    'Build 304 RC: Wartenden Update-Dienst aktivieren, vollständige Dateiprüfung beschleunigen und laufende Aktivierung nachverfolgen. Separate Reparaturseite ohne Löschen von Browserdaten.',
    'Build 303 RC: Bedarfsübersicht mit jeder Stunde einzeln samt Bedarf, V und H. Ganze Tage lesbar auf weiteren Seiten statt gleiche Stunden zusammenzufassen. Gespeicherte Zahlen bleiben unverändert.',
    'Build 302 RC: Update-Dienst vor Aktivierung erneuern und prüfen. Verlorene Bestätigung anhand des eigenen Aktivierungsbelegs erkennen; technische Berichte nennen Build und Dienstkennung. Planungsdaten bleiben unverändert.',
    'Build 262 RC: Persönliche Handschrift-Ziffernprofile mit verschlüsseltem lokalem Speicher, Scan-Ausschnitten und Profilimport. Foto-OCR berücksichtigt persönliche Ziffern bei zugeordneter Person; Vorschläge bleiben prüfpflichtig.',
    'Build 261 RC: KC-DP-PK-GRAFIK. Zusätzliche abschaltbare Personenkonto-Grafikseiten mit Tagesstunden, Gesamt und Zeitspuren; fehlende Buchungen schraffiert, Ist-Gesamt bei fehlenden Buchungen unvollständig.',
    'Build 260 RC: KC-DP-WUNSCH-SPERRE-OPTIONAL und KC-DP-TWINKEY-KLAPPBEREICHE. Freiwillige Unterbrechungen innerhalb der Kann-Zeit, offene unbekannte Tage, einklappbare zweispaltige Tagesauswahl und Sprung zur Eingabe. Bestehende Angaben bleiben gültig.',
    'Build 259 RC: vollständiger Auftrag abgeglichen (KC-DP-TWINKEY-SPERRTAG-OHNE-BEREITSCHAFT, KC-DP-TWINKEY-VERSANDMELDUNG). Bereitschaft an Sperrtagen ausblenden und beim Speichern bereinigen; bestätigter Versand am endgültigen Ausstieg mit genauem Fehlertext.',
    'Build 258 RC: Ganzer Sperrtag entfernt Bereitschaft mit Hinweis. Abschluss bestätigt den tatsächlichen Versand mit OK; Fehler behalten die Angaben für einen erneuten Versuch.',
    'Build 257 RC: Twinkey übersichtlicher (KC-DP-TWINKEY-EINFACH): Sperren als drei klare Antworten, ein Zurück je Schritt, Besetzung nur bei Wunschzeit, kurze Tageszusammenfassung, Tageskacheln mit Statusfarbe, doppeltes „Überspringen“ entfernt.',
    'Build 256 RC: Twinkey-Weg vereinfacht (KC-DP-TWINKEY-EINFACH): Fortschritt und nächster offener Tag, Rückfrage vor „Fertig“ bei offenen Tagen, Kann-Zeit nicht mehr vorausgefüllt, Wunschzeit erst nach Wahl, Bearbeiten-Knopf sofort sichtbar.',
    'Build 255 RC: Club-App-Eingang vor lokalem Import je PC reservieren, mit eigenem Token bestätigen und nach Neustart eindeutig prüfen; verlorene Reservierungen zurückrollen. Wiederherstellungs- und Zwei-PC-Liveprüfung vor FINAL offen.',
    'Build 254 RC: „Meine Angaben ausdrucken“ mit Sicherheitsabfrage, PDF-Vorschau und QR oben rechts am Ende von Matrix, Twinkey-Auswertung und einfachem Assistenten; Papierimport übernimmt am ganzen Sperrtag kein V/H/B und keine Zeiten (sichtbar zur Prüfung).',
    'Build 253 RC: Zusammenführung der Club-App-Schnittstelle (250–252 RC) mit den PDF-/QR-Korrekturen aus Build 250/251 des Hauptzweigs; Live-Handtest und serverseitige Claim-/Versionsprüfung offen.',
    'Build 252 RC: Tagesvergleich vor Überschreiben durch Club-App, bewusste Auswahl, erneute Versionsprüfung und vollständiger Abbruch bei ungültigen Angaben.',
    'Build 251 RC: Mitglieder-Buttons berücksichtigen eigene Daten, Wunschphase, gültige Zeiten und freie Zeitfenster; gesperrte Aktionen zeigen den Grund.',
    'Build 251 (Hauptzweig): „Meine Unterlagen“ in der Twinkey-Seite (auch Club-App) erzeugt Papiermatrix und Handschriftprobe; PDF-Baustein mit neuer Versionskennung geladen',
    'Build 250 RC: Club-App-Tage, geprüfter Wunscheingang mit Ersetzen, Bereitschaft und Twinkey-Status; einheitliche Istzeit-Event-ID. Live-Handtest ausstehend.',
    'Build 250 (Hauptzweig): Papierunterlagen mit Original-Kochmütze, echten Ankreuzkästchen und Anführungszeichen statt „?“ sowie größerem QR-Code oben rechts',
    'Build 249: manuellen Kassen-Dienstplan-Minitest mit sicherer Start-/Aufräumroutine vorbereitet',
    'Build 248: Dienstplan-Snapshot auch bei leerem veröffentlichten Sollplan zuverlässig bereinigt',
    'Build 247: Dienstplan-Brücke final geprüft – KC-WM-2026, Europe/Berlin, Offline-Cache und Release-Sicherung',
    'Build 246: Dienstplan-Veranstaltung KC-WM-2026, Europe-Berlin-Datumslogik und vollständiger Kassen-Datenweg abgesichert',
    'Build 245: Dienstplan-Brücke vollständig freigegeben; Snapshot-Bereinigung, lokale Datumsgrenzen und Kassen-Offlineweg abgesichert',
    'Build 244: Dienstplan-Brücke zu PC-Manager/Kasse mit lokalem Kalendertag und vollständigem Release-Manifest',
    'Build 243: Personenkonto-Kontoauszug deutlich größere Schrift zum Lesen; Präsentationsbeispiel auf wenige realistische Tage verkürzt',
    'Build 242: Originalunterlagen für Kontoauszug, Papiermatrix, Excel und Handschriftprobe direkt in Twinkey',
    'Build 242: direkter Eingabeweg mit einfacher Uhrzeitauswahl und Bereitschaft',
    'Build 241: verbesserte Handschrifterkennung mit Fotoqualitätsprüfung, adaptiver Bildaufbereitung und regelgestützter Uhrzeitenwahl',
    'Build 240: schnellerer Programmstart durch gebündelte Stylesheets und paralleles Laden der Skripte',
    'Build 239: persönliche Twinkey-Begrüßung mit dem Vornamen des angemeldeten Mitglieds',
    'Build 238: vollständiges Formularpaket mit personalisierter Excel-Matrix und QR-Identifikationsblatt',
    'Build 237: repariertes Ist-Abgleich-Protokoll und geschützte Stechuhr-Übergabe vom PC-Manager über Supabase',
    'Build 236: geschützte Supabase-Übernahme von PC-Manager-Istzeiten mit Prüfvorschau, Übernahmebestätigung und Überschneidungssperre',
    'Build 235: Anmeldebildschirm-Hinweis zur Erstanmeldung, laufender Ladebalken und Ladebildschirm beim Start, Push-Angebot nach dem Login und Abbrechen-Link im Einrichtungsassistenten',
    'Build 234: Original-Kochmütze und sichere Einrichtung vereinbarter Mitgliedszugänge über die bestehende Adminanmeldung',
    'Build 233: Druckausgabe für Tageszusammenfassung und Gesamtübersicht',
    'Build 232: Kompakte Tagesauswahl mit persönlichem Zeitstrahl und vollständigem Beispielzeitraum',
    'Build 231: Bereitschaft bei jedem Rückweg erneut prüfen und wichtige Meldungen neben Twinkey anzeigen',
    'Build 230: Vorbereitung außerhalb der Standbesetzung, zusätzliche Bereitschaft ohne Überschneidung und Stunden je Zeitraum',
    'Build 229: Eigene Wunschzeit klar anzeigen und schrittweise Rücknavigation einschließlich Abschluss',
    'Build 228: Hilfebedarf frei erkunden, geführter Tagesabschluss und Gesamtübersicht vor dem Beenden',
    'Build 227: Wunschzeit darf geplante Dienste überschneiden; bestehender Dienst bleibt als Hinweis sichtbar',
    'Build 226: Getrennte Kann- und Wunschzeiten, kompakte Besetzungskacheln mit Namen, bestätigte Alternativen und Stundenübersicht',
    'Build 224: Ruhiger geführter Einstieg mit wenigen Zeitvorschlägen, eigener Zeit und kurzer Bestätigung',
    'Build 223: Zeitkarten als Kann- oder Wunschzeit wählen; eigene Zeiten und bestätigte Erweiterung der Verfügbarkeit',
    'Build 222: Passende Bereichskarten direkt als Wunsch übernehmen, Auswahl und Sperrgründe sichtbar',
    'Build 221: Lautsprechersymbol für Twinkey, Ton beim Start ausgeschaltet',
    'Build 220: Twinkey-Einstieg direkt weiter und Besetzungsübersicht auch im isolierten Testzugang',
    'Build 219: Nach vollständiger Auswahl automatisch weiter; Weiter bleibt zusätzlich bedienbar',
    'Build 218: Besetzung, Namen und offene Zeiten direkt im Assistenten; passende Bereichsvorschläge ohne Aufklappen',
    'Build 217: Bedarfsmatrix mit allen neun Spalten als PDF drucken',
    'Build 215: laufende Tagesübersicht, Uhrzeiten ab Tagesrahmen und mitgelieferte Twinkey-Ansagen',
    'Build 214: Twinkey-Test direkt auf der Startauswahl und Mitgliederbegrüßung vor der bisherigen Auswahl',
    'Build 213: Twinkey aus dem Adminzugang mit isolierten Beispieldaten testen',
    'Build 212: Twinkey begrüßt Mitglieder und begleitet Wunschplan, Dienste und Zeiten mit freiwilligem Vorlesen',
    'Build 211: ein nicht zugestelltes Lebenszeichen nennt seinen Grund, statt lautlos wie \u201eProgramm nicht benutzt\u201c auszusehen',
    'Build 210: sichere Wunsch-Soll-Ist-Übernahme mit Sperrprüfung, Statusfilter, eindeutiger Herkunft und Fehleranzeige',
    'Build 209: Kochhelfer, persönliche Stundenübersicht, geprüfte Wunschvorschläge und einfache App-Installationshilfe',
    'Build 208: geführter Mitgliederassistent als fünfter Eingabeweg mit Bereitschaft, Freundesvorlage und Handyansicht',
    'Build 207: mobile Tagesmatrix mit Kann, Wunsch, Sperren, Reserve, V/H/B und konkreter Freundesvorschau',
    'Build 206: Excel- und CSV-Wunschimport erkennt auch XLSX-Dateien mit XML-Namenspräfixen; Freitagstest-Vorlage vollständig geprüft',
    'Build 204: verbindlicher KC-Personenstand mit zentralen IDs, sicherer Alt-ID-Migration und Ausschluss nicht planbarer Personen',
    'Build 203: Freitagspraesentation mit sicherer Testvorbereitung, Kassen-Simulation, Personenkonto und flexibler Balkenbearbeitung',
    'Build 192: Ist-Abgleich mit Laserscan, Handlungsbedarf, Filtern und lueckenlosem Wunsch-Soll-Ist-Buchungsprotokoll',
    'Build 191: eindeutige Mitgliedsnummern-Zuordnung fuer PC-Manager, Kasse und Wunschimport mit sicherem Fehlerriegel',
    'Build 190: plattformneutrale LF-Integritaetspruefung fuer identische Windows- und GitHub-Pages-Releases',
    'Build 189: Kann-Zeiten liegen wieder vollhoch hinter dem Sollbalken und lassen sich direkt verschieben, skalieren und löschen',
    'Build 186: klickbares Ansichtsmenü mit Schnellwechsel, kontextbezogenen Aktionen, Datenstand, Tastatursteuerung und Außenklick-Schließen',
    'Build 185: kompakte aussagekräftige Fairness-Seite mit Datenbasisstatus, Kennzahlen, Suche, Sortierung, Personendetails und V/H/Z-Zeitverteilung',
    'Build 184: Update-Aktivierung mit aktuellem Service Worker, direkter Bestätigung, belastbarer Wartezeit und Buildnummer-Erkennung',
    'Build 183: Live-Tableau mit aufklappbarem, geordnetem Personendetail für Status, Soll/Ist, Dauer, Restzeit, Pause, Quelle und Hinweise',
    'Build 182: Zeitraum-Auswertung zeigt je Zeitbalken Im Auswahlbereich und Gesamtdienst als gleich große Stunden-Infofelder',
    'Build 181: Uhrzeitenkopf mit Einzel-/Zeitraumauswahl, Personen- und Stundenübersicht sowie einheitlichem Live-/Planzeit-Tableau mit Ampelstatus',
    'Build 180: Planleisten vermessen und ohne abgeschnittene Buttons angeordnet; Mitarbeiter/in und dezente Wunsch-/Soll-/Ist-Farbidentität ergänzt',
    'Build 179: Sollplan-Bedienleiste logisch priorisiert, Wetter und Programm gebündelt sowie Anzeigehilfen in Ansicht & mehr zusammengefasst',
    'Build 178: Globale Personensuche springt in Wunsch, Soll und Ist exakt zur Mitarbeiterzeile und markiert sie deutlich',
    'Build 177: Warndreieck erklärt Hauptursache, Einzelprobleme und konkrete Handlungsempfehlungen auf den ersten Blick',
    'Build 176: KI-Problemstellen mit direkter Kandidatenanfrage, Lückensuche und Plannavigation',
    'Build 175: KI-Plan-Ergebnisseite mit Wunsch-/Kann-Auswertung, ausgeschöpften Problemstellen, Sperrgründen und direkter Plannavigation',
    'Build 174: Mitglieder-Team-Wunschplan mit Pseudonymen, persönlicher Lückensuche und bestätigungspflichtiger freiwilliger Schichtübernahme',
    'Build 173: Ergebnisradar mit Lösungsvorschlägen und Aushilfen-Telefonaktion, TableCore-Sortierung/Filter sowie einheitliche Pseudonymanzeige',
    'Build 172: sperrbare einklappbare Besetzungsblöcke, persönliche T/W/Z-Stunden nach Zeitlagen, Zeilenstreifen und verbreiterbarer Detailbereich',
    'Build 171: zusätzliches einklappbares Besetzungsradar in der Stundenmatrix mit T/W/Z, V/H-Abweichungen, kritischem Filter und Prüfanimation',
    'Build 169: Löschregression behoben, Kann-Zeit auswählbar/löschbar und Verschiebelinie platzsparend verdichtet',
    'Build 167: Verschiebelinie bewegt untere Planblöcke in beide Richtungen und bietet Doppelklick-Reset',
    'Build 166: verschiebbare Planunterkante und gespeicherter B-Tausch von Besetzung und Bereitschaft',
    'Build 165: Verdichtungsmodus umfasst Besetzungsmatrix, grafische Besetzung und Bereitschaftsdienst',
    'Build 164: tintensparender Originalkopf sowie Tages-, Wochen- und Gesamtplan mit Besetzungsstatistik',
    'Build 163: atomar neu bereitgestelltes Druck-Release nach erkannter Manifest-Datei-Abweichung',
    'Build 162: zweiseitiger A4-Querformat-Dienstplan fuer 18 Personen und V/H-Besetzungsgrafik in festen Bereichsfarben',
    'Build 161: Verdichtungsmodus reduziert nun verbindlich Raster-, Zellen- und Vergleichszeilenhoehen',
    'Build 160: Einklappbarer Besetzungsverlauf mit V/H-Saeulen, Sollmarken und gekoppeltem Stundenraster',
    'Build 159: Verdichtungsmodus fuer Planungszeilen und reparierte Bereichsschalter',
    'Build 158: E-Mail- und Posteingangsfenster professionell ausgerichtet, gegliedert und responsiv aufgebaut',
    'Build 157: Zeitbereich eines markierten oder verschobenen Balkens wird live im Stundenkopf hervorgehoben',
    'Build 156: kompakte Originalhoehe der Balken wiederhergestellt; groessere Beschriftung bleibt erhalten',
    'Build 155: groessere Balkenschrift und nahezu volle Zeilenhoehe in Wunsch-, Soll-, Ist- und Bereitschaftsplanung',
    'Build 154: Schnellplanung aus dem rechten Bereich mit eindeutigem Auswahlmodus, Klick-Standardzeit und flüssigem Ziehen',
    'Build 153: Wunschphasen-Ampel wechselt exakt zwei Kalendertage vor Frist auf Gelb',
    'Build 152: kompakter registerbezogener Planstatus in der Steuerzeile und deutlicher Pausenmarker mit Regeldetails',
    'Build 151: Herkunftskarten nutzen volle Fensterbreite; Verlaufsspalte vergroessert und sicher umbrochen',
    'Build 150: groessere zweispaltige Herkunftsverlaeufe und lesbare Farblegenden mit Hover und Touch',
    'Build 149: Herkunft links, Pause rechts und zentrale Textvergroesserung fuer kleine oder abgeschnittene Inhalte',
    'Build 148: Mitarbeitersortierung ohne Render- und Flackerschleife',
    'Build 147: gemeinsamer rollenbasierter Projektschlüssel und sichere Sync-Generation 2; alte Pakete bleiben archiviert',
    'Phase 39: Sichtbare Zeilentrennung und abwählbare Mitarbeiter in Sammelvorschauen',
    'Phase 31: Quellenbadges an Soll- und Istbalken mit Änderungskennzeichnung und Tooltip',
    'Phase 30: kompakte grafische Besetzung mit T/W/Z, Soll/Ist, V/H/B und Bereitschaft',
    'Schraffierte Wunsch- und Reservebalken erhalten kontrastreiche Textovale',
    'Phase 29: Wunsch- und Istplan mit stündlicher Standbesetzungs- und Bereitschaftsauswertung',
    'Aufgeklappte Mitarbeiterblöcke enden nach vier Detailzeilen mit einer klaren Abschlusslinie',
    'Phase 28: touchfreundliche Mitarbeitersortierung nach Name, Beginn, Tageszeit, V/H/B und Stunden',
    'Bearbeiten-Hinweis wird nach drei Sekunden automatisch ausgeblendet; Bearbeitungsmodus bleibt aktiv',
    'Phase 26 Fokus erweitert: Register, Wunschphasen-Banner, linke Kopfbedienung und interne Dashboard-KPIs werden im Arbeitsmodus ausgeblendet',
    'Phase 27 Korrektur: Wunschlegende kollisionsfrei in der vorhandenen Infozeile statt ueber der Zeitachse',
    'Phase 27: Wunschlegende in der Zeitachse und sicherer manueller OCR-Pruefweg bei unlesbarem QR',
    'Phase 26: stabiler Planungsfokus fuer Notebook-Bildschirme; Beobachterschleife behoben und Startmessung regressionsgeprueft',
    'Phase 25: lokale Foto-OCR mit QR-Personenzuordnung, Perspektivkorrektur, Formularraster und sicherem manuellen Pruefweg',
    'Phase 24: Handschriftprobe mit sechs klar getrennten und gerahmten Bereichen fuer Ziffern, Buchstaben, Verwechslungen und DP2-Praxis',
    'Phase 21: Wunschabgabe-Check nach Eingabeweg mit gezielter Erinnerung und globalem Undo/Redo für 40 Änderungen',
    'Phase 20: Original-Excelmatrix reparaturfrei wiederhergestellt, A4-Einseitendruck und großzügige Handschriftfelder',
    'Phase 19: live berechnete Bedarfsmatrix mit automatischer Konsistenz von Gesamt, Vorne und Hinten',
    'Phase 18: Bedarfswerte wieder direkt editierbar, kompakte Register und reparaturfreie personalisierte Excel-Ausgabe',
    'Phase 17: personalisiertes Formularpaket mit PDF-Verfügbarkeitsmatrix, Excel-Wunschmatrix und dreiseitiger Handschriftprobe',
    'Gemeinsame gespeicherte Profil-ID und datensparsamer QR-Bezug ohne Klarname oder interne Personen-ID',
    'Phase 16: gemeinsamer Import-Prüfkern für Excel, Foto und Handschrift mit Pseudonymzuordnung, Feldsicherheit, Überschneidungs- und Duplikatprüfung',
    'Persönlicher Handschriftprofil-Lernbogen V1 im Formularzentrum zum direkten Herunterladen',
    'Phase 14: konsolidierte Tagesauswahl, V/H-Stundenmatrix, Register Abweichungen und zentraler Formularbereich',
    'Chrome-Startoptimierung: Service-Worker-Metadaten werden pro Start geteilt statt für jede Laufzeitdatei erneut gelesen',
    'Phase 6: kompakte Bedarfssteuerung und registerbezogene Aktionsmenüs mit rechtem Ziehgriff',
    'Phase 5: Register Bedarf mit Tages-, Wochen- und Zeitraumansicht sowie PC-Manager-Wetter und Bühnenprogramm',
    'Phase 4: einheitlicher Wunschvertrag mit Sperrzeit und Sperrtag für Direkteingabe, Excel/CSV und Foto-Prüfung',
    'Phase 3: Register Fairnis mit Iststunden, personenspezifischer Vergleichsbasis, Filtern und zugänglicher Balkengrafik',
    'Beschleunigter Programmstart: verifizierter Release-Cache wird sofort angezeigt, vollständige Startprüfung läuft weiter im Hintergrund',
    'Phase 2: entschlackte Kopfzeile, kontextbezogene Hauptaktionen und zentrale Meldungszeile',
    'Eigener verschlüsselter DP3-Gerätespeicher verhindert Kollisionen mit älteren Dienstplan-Installationen',
    'Automatische Update-Erkennung mit klarer Ja-/Nein-Abfrage für jede höhere Version oder Buildnummer',
    'V0.20 Phase 1: additive Hauptregister für Dashboard, Wunschplan, Sollplan, Istplan und Stundenmatrix',
    'Gemeinsame responsive Registerbedienung mit Tastaturnavigation und eindeutigen Textzuständen',
    'Vollständiges Laufzeitmanifest mit SHA-256-Prüfung aller lokalen Programmdateien',
    'Atomare Cache-Auslieferung verhindert Mischstände aus alten und neuen JavaScript-/CSS-Dateien',
    'Authentifizierter Zustand wird nicht mehr ohne vorhandenes Supabase-Zugriffstoken rekonstruiert',
    'Reproduzierbare Release- und Integritätsprüfung ergänzt',
    'Pastellfarbene Start-/Zielzeilen beim Markieren und Verschieben von Dienstbalken'
  ],
  generatedAt:new Date().toISOString(),totalRuntimeBytes,files
};
await writeFile(path.join(root,'update-manifest.json'),JSON.stringify(manifest,null,2)+'\n','utf8');
console.log(`Manifest geschrieben: ${files.length} Dateien, ${totalRuntimeBytes} Runtime-Bytes`);
