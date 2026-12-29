## Build 355 – Fehlende Gehen-Buchung ist nicht Mitternacht

- Fehlende oder leere Rohbuchungszeiten bleiben im Club-Kontoauszug leer statt als 00:00 Uhr übertragen zu werden. Im DP2-Ausdruck steht ausdrücklich „Kommen fehlt“ beziehungsweise „Gehen fehlt“. Tatsächlich eingetragene Mitternacht bleibt gültig.
- Vom Planer bestätigte Arbeitszeiten und deren Stunden bleiben unverändert. Unvollständige Rohbuchungen ergeben keine erfundenen Arbeitsstunden.
- Bereits erledigte und identische Sondermeldungen erscheinen nicht erneut als unbestätigt im Kontoauszug. Neue oder geänderte Meldungen bleiben sichtbar; die gespeicherten Prüfentscheidungen des Istzeiten-Eingangs gelten auch für den Ausdruck und die Veröffentlichung.
- Regressionstests für fehlende, leere und echte Null-Uhr-Zeiten, unveränderte Iststunden und erledigte gegenüber neuen Meldungen.

## Build 354 – Abrechnung mit einem Ablauf vorbereiten

- „Abrechnung vorbereiten“ holt die Eingänge, übernimmt passende Zeiten in der aktuellen Suchauswahl, entfernt eindeutige Dubletten aus dem offenen Eingang und aktualisiert den Club-Kontoauszug. Ergebnis mit übernommenen Zeiten, bereinigten Dubletten und verbleibenden Prüffällen.
- Für genau eine geprüfte Person können alte Restmeldungen gemeinsam abgeschlossen werden; ein letzter Vergleich zeigt alle beibehaltenen Zeiten. Vor dem zentralen Abschluss werden alle Quellfassungen und Istzeiten nochmals geprüft.
- Gleiche eingegangene Zeiten derselben Person werden als ein Fall mit mehreren Quellen gezeigt und nur einmal gebucht. Eigene Ansichten für offene Prüffälle, Dubletten und Erledigtes; zentral gespeicherte Bereinigung bleibt nach erneutem Laden erhalten.
- Abweichende, unvollständige oder zwischenzeitlich geänderte Meldungen bleiben zur Prüfung. Stundenbuchungen werden durch die Dublettenbereinigung nicht gelöscht oder geändert; Originalmeldungen bleiben zur Nachvollziehbarkeit erhalten.

## Build 353 – Geklärte Meldungen verlassen den Istzeiten-Eingang

- Eine Sondermeldung für dieselbe Person, denselben Tag und dieselben bereits gebuchten Zeiten zählt nicht erneut als offen und erzeugt keine zweite Buchung.
- Alte abweichende oder unvollständige Meldungen können nach sichtbarem Vergleich mit „Gespeicherte Zeit gilt · Meldung erledigen“ abgeschlossen werden. Die Entscheidung wird zentral gespeichert; Originalmeldungen und Istzeiten bleiben erhalten.
- Ändert sich die Quellmeldung oder die zugrunde liegende Istzeit, erscheint die Meldung erneut zur Prüfung. Veraltete Vorschau, fehlende Rechte und Speicherkonflikte sperren den Abschluss; Offline-Speicherung wird nicht als zentral bestätigt ausgegeben.

## Build 352 – Bestätigte Istzeiten im Club-Kontoauszug

- Nach zentral bestätigter Istzeit-Übernahme aktualisiert DP2 den Club-Kontoauszug direkt, unabhängig vom automatischen Sync-Takt. Speicherung und Veröffentlichung bleiben getrennt: eine fehlgeschlagene Veröffentlichung nimmt keine Bestätigung zurück und erzeugt keine zweite Buchung.
- Im Istzeiten-Eingang gibt es „Club-Kontoauszug aktualisieren“ zum Nachholen bereits gespeicherter Zeiten. Fehler und ausstehende Speicherung bleiben sichtbar; kein Veröffentlichen bei Speicherkonflikt. Keine neuen Zeiten oder Sollplanänderungen.

## Build 351 – Fehlende Angaben sofort erkennen

- Istzeitkorrektur mit auswählbaren Begründungen: Stundenzettel, Gespräch, Auf-/Abrunden, erneute Prüfung oder versehentliche Falscheingabe. Eigene Ergänzungen bleiben möglich und werden beim Auswählen nicht gelöscht.

- Gemeinsame Hinweise für Pflichtfelder in Formularen und Eingabedialogen: am Feld, in einer Zusammenfassung vor den Aktionen und mit optisch gesperrter Speichertaste. Abbrechen und Schließen bleiben möglich.
- Istzeitkorrektur verlangt den Grund erst bei einer tatsächlichen Änderung. Weitere Regeln betreffen Ausfall, Bereitschaftsaktivierung, Veröffentlichung, Ist-Abschluss/Wiederöffnung, Wunsch/Dienst/Bereitschaft, Regeln, Tagesdaten und Dokumentzeiträume. Dynamische Formulare einschließlich Sondereinsätzen werden mitgeprüft.
- Optionale und ausgeblendete Felder bleiben optional; eigene Fachprüfungen, Berechtigungs- und Wartesperren werden beibehalten. Kein Ändern von Eingabewerten, keine Speicherung oder Protokollierung durch die Hinweisfunktion.

## Build 350 – Bestätigte Handy-Istzeiten im Balken erkennen

- Übernommene Handy-Istzeiten zeigen am tatsächlichen Ist-Balken ihre Bestätigung. Quelle und Tooltip unterscheiden Planerbestätigung und automatische Handy-Übernahme; die bisherige falsche manuelle Herkunft entfällt.
- Der Bestätigungsmarker erscheint nur für eine aktive zugeordnete Buchung der passenden Person, des Tages und der aktuellen Meldungsversion mit passenden oder ausdrücklich korrigierten Zeiten. Offene und widersprüchliche Meldungen bekommen keinen Marker.
- Das Ergebnisfenster bietet den direkten Aufruf des betroffenen Istplan-Tages und markiert bei einer Person deren Zeile. Keine neuen Zeitwerte oder automatische Entscheidungen.

## Build 349 – Geschützte Ist-Korrekturen eindeutig prüfen

- Eine offene Mitgliedsmeldung mit bereits zugehöriger Planer-Korrektur wird vor der Entscheidung als Konflikt gezeigt. Bloßes Bestätigen darf keine unveränderte Zeit als erfolgreich übernommen zählen.
- Bereits bestätigte und gebuchte Meldungen bleiben erledigt, auch nach erneutem Laden; echte neue Änderungen werden wieder geprüft. Abweichende geschützte Zeiten werden nur ausdrücklich mit Grund korrigiert.
- Regression: bestätigte Meldung nach erneuter Wiederherstellung, neue Quellversion, geschützte Korrektur bei offener Meldung und ausdrückliche Korrektur ohne zweite Buchung.

## Build 348 – Eindeutiges Ergebnis nach Istzeiten-Übernahme

- Eigenes Ergebnisfenster nach Einzel- und Sammelübernahme: Anzahl ausgewählt, übernommen und in Supabase bestätigt. Teilfehler und Speicherfehler erscheinen ausdrücklich ohne vollständige Erfolgsmeldung.
- Die Meldung bleibt bis zum Schließen sichtbar; bei einer Person steht ihr Name dabei. Nach erfolgreicher Speicherwiederholung folgt ebenfalls eine Bestätigung.
- Sammelübernahme und Zähler berücksichtigen die Suchauswahl. Wer nach einer Person sucht, übernimmt dadurch nur deren angezeigte passende Zeiten.

## Build 347 – Dauer neben den Uhrzeiten im Istzeiten-Eingang

- Soll, gemeldetes Ist und vorhandene Istzeit zeigen direkt hinter der Zeitspanne die Dauer, etwa 09:00–12:00 · 3 Stunden oder 18:00–22:00 · 4 Stunden.
- Bruchteile mit deutschem Dezimalkomma, einzelne Stunde und Folgetag werden korrekt angezeigt. Fehlende Endzeiten erhalten keine erfundene Dauer. Pausen stehen weiterhin getrennt; die Anzeige verändert keine Buchungen oder Stundenberechnung.

## Build 346 – Update-Dienst ohne Start-Download aktivieren

- Der Service Worker wartet bei seiner Installation auch ohne vorhandenen Programmcache nicht mehr auf den vollständigen Programmdownload. Dadurch kann der Update-Dienst vor Ablauf der Aktivierungsfrist starten.
- Prüfung und atomare Aktivierung des bereitgestellten Releases bleiben bestehen. Keine Browserdaten, Sitzungen oder Planungsdaten werden gelöscht.
- Regression: Erstinstallation ohne Metadaten und Upgrade mit vorhandenem Release aktivieren ohne Netz- oder Cachezugriff; bestehende Update-Reparatur mit anschließender Programmöffnung bleibt geprüft.

## Build 345 – Beantwortete offene Ist-Rückmeldungen bestätigen

- Club-App-Antworten mit Status „offen“ sind einzeln bestätigbar, einschließlich korrigierter Zeiten. Unbeantwortete Anfragen bleiben gesperrt; keine automatische Freigabe.
- Gemeinsamer Eingang und bisherige Rückmeldungsliste verwenden dieselbe Entscheidungsprüfung. Fehler nennen Person, Datum und Status.
- Serverkorrektur in supabase/fixes/dp_answered_open_replies.sql: vorhandene RPC akzeptiert beantwortete offene Zeilen bei unveränderter Anmeldung, Organisations- und Rollenprüfung. Keine bestehende Meldung oder Zeit wird durch das Update geändert.
- Regression: offene Antworten, Korrektur bestehender Buchung, unbeantwortete Anfrage, fehlendes Korrekturrecht und mobiler Übernahmebutton.

## Build 344 – KC-DP-ACTUAL-INBOX

- Gemeinsamer Istzeiten-Eingang: Kassen-/App-Stechuhr, manuelle Club-App-Rückmeldungen und Sonderstunden. Passende Buchungen gemeinsam übernehmen; offene Fälle bleiben unabhängig prüfbar.
- Personenbezogene Karten mit Soll, bestätigtem Ist, vorhandener Buchung und sichtbaren Hinweisen; Zeitkorrektur mit Grund, Folgetag und Rechteprüfung, Für-später-Ansicht und Suche.
- Quelle und gespeicherter Stand werden vor der Entscheidung erneut verglichen. Kein stilles Überschreiben, keine erfundenen Zeiten, keine Rundung, keine doppelte Buchung. Erfolg erst nach Supabase-Bestätigung; getrennte Behandlung ausstehender Quittierungen.
- Bestätigte Rohmeldungen bleiben bei manueller Korrektur nachvollziehbar und werden erst bei einer echten Quelländerung erneut angeboten. Sonderstunden werden nicht automatisch normalen Standdiensten zugeordnet.
- Definition of Done: Offline-Kernprüfung mit echten Ist-/Rückmeldungs-Cores und Browserprüfung des mobilen Ablaufs einschließlich Fehlern, Korrektur, Sammelübernahme und Speicherwiederholung. Bestehende Datei-/Expertenwege bleiben verfügbar.

## Build 343 – KC-DP-STANDBY-PDF

Bereitschaften werden getrennt von Diensten über die bestehende Tagesveröffentlichung übertragen (KC_DP_STANDBY_V1). Keine Telefonnummern, keine Änderung an Bedarf oder Arbeitsstunden. Die Club-App benötigt den passenden Lesestand Server 4.25.0 für Gesamt- und Einzel-PDF. Eine leere Liste entfernt veraltete Bereitschaft.

## Build 342 – Bereitschaft im Anlegen-Dialog

- Dienstklasse „☎ Bereitschaft“ bei neuen Einträgen: eigene Bereitschaft, keine Arbeitsstunden und keine Dienstbuchung für die Kasse. Person, Datum und Uhrzeiten bleiben im Dialog erhalten.
- Eigene Rechteprüfung, Telefonnummer und Bereitschaftsprüfung; bestehende Dienste werden nicht in Bereitschaft umgewandelt.
- Unvollständige Bereitschaftszeiten werden zurückgewiesen.

## Build 341 – Istzeit-Import verständlich prüfen

- Sperrgründe und betroffene Personen stehen direkt vor der Übernahme, auch auf schmalen Bildschirmen.
- Gesperrte Übernahme klar gekennzeichnet; fehlerfreie ausgewählte Zeilen lassen sich ausdrücklich separat auswählen. Keine automatische Änderung vorhandener Istzeiten.
- Browserprüfung für Überschneidungen, Auswahl, unveränderte Zeiten und zentrale Speicherung.

## Build 340 RC – Kontoauszug für die Club App: Tageszeilen (KICC-F-115 / DP2-F-KONTO-02)

Club App 4.12.0 (Hansi 05.12.2026: „In Club App bei Mein Stundenkonto muss ein Button Kontoauszug hin … wie in dp3“, Konzept KICC `docs/KONZEPT-CLUB-KONTOAUSZUG.md`).
- `src/core/konto-publish.js` 0.2.0: neben den Ist-Zeilen (V1, unverändert) veröffentlicht DP2 die **Tageszeilen des Kontoauszugs** je Person (Vertrag `KC_DP_KONTO_V2`, `kc_dp_konto_tage_publish`, Migration im Repo KC-Clubapp `20261205_kc_dp_konto_tage_published.sql`): Wunsch, Soll, Ist geprüft (mit Kennzeichen), Ist aus Buchungen (Quelle), Hinweise als Code (gemeldet, wartet, nicht da, abgelehnt …), Marker (korrigiert, Buchung fehlt …) und die Minuten Wunsch/Soll/Ist/Buchung/Sonder/gemeldet.
- Erzeugt mit `K.personAccountPrint.buildRows` – dieselbe Rechnung wie der Kontoauszug. Nicht veröffentlicht: Gründe als Freitext, Stimmung, Präsentationsbeispiele, Testpersonen, Externe.
- Eigener Takt im Auto-Sync (nur bei Änderung, nur Planungsrollen). Ein Fehler bei den Tageszeilen (z. B. Migration noch nicht eingespielt) hält V1 nicht auf und steht in `K.kontoPublish.state.lastTageError`.
- Test `tools/test-konto-publish.mjs` erweitert (gleiche Summen wie der Kontoauszug, keine Freitext-Gründe, eigener Takt).

## Build 339 RC – Teil-Übernahme aus der Tauschbörse (KC-DP-CLUB-TAUSCH-TEIL)

Club App 4.7.0 (Hansi 04.12.2026: „Christina kann nur einen Teil übernehmen“, KC-Clubapp `docs/KONZEPT_DIENST_TAUSCH_TEIL.md`). Angebote mit `teil=true` decken nur ein Stück des Dienstes ab.
- Bestätigt → DP2 teilt den Dienst: das übernehmende Mitglied bekommt einen neuen Dienst `<Dienst>-T<Tausch>` (gleiche Kennung wie „Mein Dienst“ in der Club App), der Abgeber behält die Reststücke; liegt das Stück in der Mitte, entsteht ein zweiter Dienst `…R`. Die übrige Pause liegt beim längsten Stück.
- Rest-Angebote finden den Dienst auch in schon geteilten Stücken; gleiche Zeiten → wie eine ganze Übergabe (Person wechselt). Steht das Stück bei einer dritten Person: Konflikt, nichts ändern. Genau einmal je Angebot.
- Tauschbörse zeigt „✂️ Teil“; Test `tools/test-club-dienst-tausch.mjs` Teil 9b.

## Build 338 – Zeitraster der Tagesplanung

- Tagesraster und Besetzungsanzeige reichen bis zum Ende vorhandener Dienste. Zusätzliche Stunden außerhalb der Regelzeit ändern den Bedarf nicht.
- Regressionstest für Soll/Ist, ausgeblendete Datensätze und stabile Personenzuordnung.

## Build 337 RC – Veralteten Verantwortungszusatz aus Planungsprofil entfernen

Der bisherige Verantwortungszusatz des betroffenen Planungsprofils entfällt in Anzeige und neu erzeugten Plänen. Auch aus älteren gespeicherten Personenständen und erneuten Personenimporten wird der Zusatz gezielt entfernt. Andere Qualifikationen, Dienstzeiten und Anmelde-/Administratorrechte bleiben erhalten. Aktuelle Diensttausch-Funktionen übernommen.

## Build 335 RC – Tauschbörse der Club App im Dienstplan (KC-DP-CLUB-TAUSCH)

Auftrag B2 aus KC-Clubapp `docs/CODEX_AUFTRAG_DIENST_TAUSCH.md`, Freigabe Hansi 04.12.2026. DP2 liest die Tauschbörse der Club App über `kc_dp_dienst_tausch_liste` (nur lesen, Probe-Angebote kommen nie an; Migration im Repo KC-Clubapp). Im Auto-Sync (höchstens alle 5 Minuten, nur mit Planerrecht `roster.swap.resolve`) werden bestätigte Übergaben in den Sollplan geschrieben: der Dienst geht von der abgebenden auf die übernehmende Person, genau einmal je Angebot, mit Prüfprotokoll und Synchronisierung; der nächste Abgleich veröffentlicht ihn. Steht der Dienst schon bei der übernehmenden Person, ist nichts zu tun; steht er bei einer dritten Person oder fehlt er, bleibt der Sollplan unverändert und der Planer sieht einen Hinweis. Neu unter Soll → Menü: „🔁 Tauschbörse der Club App“ mit „Wartet auf Bestätigung“, „Sucht Ersatz“ und „Bestätigt“. Bestätigt oder abgelehnt wird weiter in der Club App. Test: `tools/test-club-dienst-tausch.mjs`.

## Build 336 RC – Tausch in DP2 bestätigen oder ablehnen (KC-DP-CLUB-TAUSCH-ENTSCHEIDEN)

Build 335 wurde nie veröffentlicht (Seitenablauf verlangt je Commit eine höhere Buildnummer); 336 enthält 335 und:

**04.12.2026 (Hansi „alle drei bauen und heute einspielen“):** Der Planer bestätigt oder lehnt einen Tausch jetzt direkt im Dialog „🔁 Tauschbörse der Club App“ ab (✅ Bestätigen bei „Wartet auf Bestätigung“, ✖ Ablehnen mit optionalem Grund). DP2 ruft dafür `kc_dp_dienst_tausch_entscheiden` auf (gleiche Regeln wie die Club App, Rechte prüft die Datenbank: aktive Planerrolle; Migration im Repo KC-Clubapp). Bestätigt → der Dienst wird sofort im Sollplan umgeschrieben (genau einmal, Prüfprotokoll `swap.club.decide` + `swap.club.apply`). Die Mitteilungen (beide Beteiligten, alle anderen Mitglieder) schickt der Club-Server. Ohne Planerrecht keine Knöpfe und kein Aufruf. Test: `tools/test-club-dienst-tausch.mjs` (Teil 9).

## Build 334 RC – Dienst auf dem Handy per Langdruck löschen

Nur das nächstgelegene berührte Element öffnet sein Langdruck-Menü; übergeordnete Zeitfelder überschreiben das Dienstmenü nicht mehr. Kontextmenüs bleiben innerhalb des Bildschirms, sind bei Bedarf scrollbar und haben auf Touchgeräten ausreichend große Schaltflächen. Löschen weiter nur mit Bearbeitungsrecht und Bestätigung; bestehender Speicher- und Rückgängig-Weg unverändert.

## Build 333 RC – Aushilfen: Wunschplan als Verfügbarkeitsquelle

Ein vollständig abdeckender Verfügbar- oder Bevorzugt-Wunsch gilt für Aushilfen zusätzlich zur persönlichen Zeitmatrix. Sperrtage und überlappende Sperrzeiten haben Vorrang. Teilweise abdeckende Wünsche, gelöschte Angaben und „nur wenn nötig“ reichen allein nicht. Keine automatische Dienst- oder Bereitschaftsübernahme; keine Datenänderungen. Zusätzlich: verwundbare ws-Testabhängigkeiten auf Patchstände aktualisiert; exakt geprüfte historische Fehlalarme der vollständigen Schlüsselprüfung dokumentiert.

## Build 332 RC – Schlüsselanzeige zuverlässig veröffentlichen

GitHub Pages wird erst in einem getrennten, vom erfolgreichen Verpacken abhängigen Job aktiviert. Das verhindert die unmittelbar nach dem Upload fehlgeschlagene Artefakterkennung des Veröffentlichungsschritts. Augen-Schalter und kurze Zeichenanzeige aus Build 330 enthalten. Keine Planungsdaten geändert. Die Tagesübergabe gibt außerdem das freigegebene PC-Manager-Programm aus derselben Quelle wie die Bildschirmanzeige weiter; Bedarf und Dienste bleiben unverändert.

## Build 331 RC – Veröffentlichungspaket vor Aktivierung prüfen

Die Veröffentlichung wartet explizit auf das hochgeladene GitHub-Pages-Paket und bricht bei ausbleibender Bereitstellung ab. Der Ablauf darf die eigenen Build-Artefakte lesen. Geräteschlüssel-Anzeige aus Build 330 unverändert enthalten.

## Build 330 RC – Geräteschlüssel kontrolliert anzeigen

Beim Tippen des Geräteschlüssels bleibt nur das zuletzt eingegebene Zeichen 0,8 Sekunden lesbar. Augen-Schalter zeigt den Schlüssel auf Wunsch bis zu zehn Sekunden, erneutes Klicken verbirgt ihn sofort. Beim Verlassen des Feldes, Entsperren oder Wechseln in den Hintergrund wird wieder maskiert. Eingabe, Verschlüsselung und Speicherung unverändert; keine Protokollierung des Schlüssels.

## Build 329 RC – Einheitliches Rechtsklickmenü im Sollplan

Wunschvergleich auch über Rechtsklick auf lila Vergleichsbalken und freie Zeitfelder ausblendbar. Der alte globale Rechtsklick-Handler mit irreführender Soll-zu-Ist-Frage entfällt; Rechtsklick öffnet nur das passende Menü. Keine Planungsdaten werden dadurch verändert.

## Build 328 RC – Wunschvergleich im Sollplan

Wunsch-/Kann-Balken sind im Sollplan standardmäßig ausgeblendet. Sichtbarer Schalter für den gesamten Plan, Rechtsklick auf Name oder Dienst für einzelne Personen und den gesamten Plan. Auswahl bleibt auf diesem Browser gespeichert; keine Änderungen an Wünschen, Diensten oder Supabase.

## Build 327 RC – Teilübernahmen bleiben offen

Sollplan- und Bereitschaftsimporte mit Fehlern werden nicht mehr als vollständig übernommen quittiert. Gültige Positionen bleiben gespeichert, offene Positionen erscheinen im Hinweis und können erneut geprüft werden; Wiederholung ohne Dubletten. Auch ein alter lastApplied-Merker darf Fehler nicht still quittieren. Der Server weist Quittungen mit skipped/fehler/remaining, offenen Problemen oder complete=false ab. Rechte unverändert. Persönliche Zeitgrenzen werden nicht still erhöht.

## Build 326 RC – Kontoauszug für „Mein Stundenkonto“ der Club App (KICC-F-113 Phase 2, DP2-F-KONTO-01)

Wunsch Hansi 24.11.2026 („ein Stundenkonto pro Person … wie kommen die Stunden her“), Schritt 2 nach dem Einspielen am 25.11.2026: Die Club App zeigt dieselben Zahlen wie der DP2-Kontoauszug – eine Wahrheit, keine zweite Rechnung (Konzept: KC-Infrastructure-Control-Center `docs/KONZEPT-CLUB-STUNDENKONTO.md`).

- Neues Modul `src/core/konto-publish.js` (`K.kontoPublish`): je Ist-Zeit eine Zeile mit Person, Tag, Zeiten, Pause, **gezählten Minuten wie im Kontoauszug** (`K.personAccountPrint.counted`/`active`/`breakMinutes`, jetzt mit ausgegeben), Art (Stand / Sondereinsatz / Zeit aus Erstattung), Anlass, Tätigkeit, korrigiert, Tag abgeschlossen (`K.daysPublishBridge.istStatusFor`), Prüfsumme.
- Veröffentlichung per `kc_dp_konto_publish` (Tabelle `kc_dp_konto_published`, Migration im Club-App-Repo `20261125_kc_dp_konto_published.sql`): Gesamtstand je Veranstaltung, Server schreibt nur geänderte Zeilen. Auto-Sync ruft `K.kontoPublish.poll()` (höchstens alle 5 Min.); unverändert → keine Server-Anfrage; nur Planungsrollen.
- Neuer Test `tools/test-konto-publish.mjs` (in `npm run test:smoke`): Summe je Person = Kontoauszug „Ist geprüft“.

## Build 325 RC – Zeit aus der Erstattung automatisch buchen (KICC-F-112, DP2-F-SE-09)

Wunsch Hansi 24.11.2026: Wer z. B. mit dem eigenen Auto Wurst beim Metzger abholt und zum Weihnachtsmarkt bringt, reicht in der Club-App unter 💶 Erstattung Kilometer **und Zeit** in einem Antrag ein. Die Zeit soll „nicht erst in DP2 freigegeben“ werden (Konzept: KC-Infrastructure-Control-Center `docs/KONZEPT-CLUB-ERSTATTUNG-STUNDEN.md`).

- Die Club-App legt die Zeit als Stundenmeldung mit Quelle `erstattung` an, gleich **bestätigt** (Tabelle, Funktionen und Migration im Club-App-Repo: `20261124_kc_dp_erstattung_stunden.sql`).
- `src/core/hour-reports.js` 0.4.0: `autoSync()` holt per `kc_dp_hour_reports_auto` ab, bucht über den vorhandenen Ist-Kern (`self_report`, wie beim Bestätigen) und quittiert mit `kc_dp_hour_report_auto_ack`. Lehnt der Kassenwart den Antrag ab (`zurueckgezogen`), wird die Ist-Zeit zurückgenommen. Erst lokal buchen, dann quittieren – ein verlorener Quittungsaufruf führt nie zu einer Doppelbuchung (Wiedererkennung über `hourReportId`). Unbekannte Person oder abgeschlossener Istplan → wartet mit Grund, nichts geht verloren.
- Auto-Sync-Takt ruft `autoPoll()` (höchstens alle 5 Minuten, nur Planerrollen); „⇩ Club-App-Meldungen abholen“ bucht ebenfalls gleich mit.
- Planer-Dialog ★ Sonderstunden-Eingang: neuer Reiter **„Automatisch (Erstattung)“**, je Zeile „↩ Zurücknehmen“ mit Pflicht-Grund (`kc_dp_hour_report_storno`, erst Supabase, dann lokal). Das Mitglied wird von der Club-App informiert.
- Sondereinsätze: neuer Termin-Modus **„Ständig (jeder Tag)“** (`wiederkehrend: 'laufend'`), z. B. „Besorgungen & Fahrten“ – Vorbelegung in der Club-App-Erstattung.
- Bisheriger Weg „Sonderstunden melden“ (Twinkey) unverändert mit Bestätigung durch den Planer.
- Neuer Test `tools/test-hour-reports-auto.mjs` (in `npm run test:smoke`).

## Build 324 RC – Bereitschaft aus der Club-App übernehmen

Die Sollplan-Übergabe aus der Club-App (KC-DP-SOLL-UEBERGABE) bringt jetzt auch die Bereitschaft mit (Wunsch Hansi 24.11.2026, KC-DP-SOLL-BEREITSCHAFT). In der Vorschau erscheint sie mit 🛎️ als neu/geändert/entfällt/unverändert und wird bei „Übernehmen“ als Bereitschaft eingetragen – nie als Dienst, nicht an die Kasse. In DP2 geänderte oder von Hand angelegte Bereitschaften bleiben (Überschneidung → nicht übernehmbar); ein fehlerhafter Stand löscht nichts, auch keine Dienste. Ältere Übergaben ohne Bereitschaft ändern an der Bereitschaft nichts. Korrektur: gelöschte oder abgesagte Bereitschaften zählen bei der Überschneidungsprüfung nicht mehr. Tests für neu, geändert, Schutz, Löschen, Übersprungen, Rechte, Rücknahme und Kassenzeilen.

## Build 323 RC – Dienstplan-Druck mit Filtern

Neuer Einstieg „Druck / PDF“: eigene Wünsche, Sollplan, Gesamt, Einsatzplan, Regelmatrix mit Besetzung und Programm-Zuschlag, Soll-/Wunschstunden, Lücken und Planungsvorschläge. Zeitraum, Tage, Personen/Einzelplan, V/H, Bereitschaft, Matrixzeilen und Zusatzblätter auswählbar. A4 quer, ein Blatt oder zwei Blätter breit mit Überlappung. Ganze Tagesblöcke, Logo, Stand, Seitenzählung; komprimierte Vektor-PDFs ohne Verläufe. Eigene Wünsche aus belegten Mitgliedsquellen; keine Kommentare oder Gesundheitsangaben; Ausfälle ausgeblendet. Bereitschaft zählt nie als Dienstzeit. Reine Ausgabe, keine Planänderung oder Club-App-Aktualisierung.

## Build 322 RC – Sichere Club-App-Sollplan-Übernahme

Fehlerhafte Übergaben lösen keine Löschung bestehender Dienste aus, auch bei ungültigen Personen- oder Übernahmeschlüsseln. Jede Änderung am DP2-Sollstand, Ist-Bezug oder Tauschanfragen nach der Vorschau verlangt einen neuen Vergleich. Tests für ungültige Zeiten, Schlüssel, unbekannte Personen sowie erneute Änderungen an bereits geschützten Diensten. Keine Änderung an echten Planungsdaten.

## Build 321 RC – Sollplan aus der Club-App übernehmen (KC-DP-SOLL-UEBERGABE)

- Neues Modul `src/core/club-soll-inbox.js`: Die Club-App übergibt ihren berechneten Sollplan als vollständigen Stand (`kc_dp_soll_uebergabe_pending`/`_ack`, Tabelle und RPCs im Club-App-Repo). Im Sollplan erscheint für Planer „📥 Plan aus der Club-App übernehmen“ bzw. „📥 Änderungen aus der Club-App: … neu · … geändert · … entfällt“ (Abruf beim Öffnen des Sollplans, höchstens alle 5 Minuten).
- Vorschau je Zeile: ➕ neu, ✏️ geändert, ➖ entfällt, ＝ unverändert, ⛔ nicht übernehmbar (unbekannte oder nicht planbare Person, kein Veranstaltungstag, Prüfung des Dienstes, Überschneidung mit einem DP2-Dienst). Übernommene Dienste, die in DP2 geändert wurden, Ist-Zeiten, eine Tauschanfrage oder einen anderen Status haben, zeigt sie als ⚠️ mit Wahl „DP2 behalten“ (Standard) oder „Club-Stand übernehmen“. Von Hand in DP2 angelegte Dienste werden nie verändert. Hat die Club-App zu einer Person/einem Tag nichts übergeben (Person dort nicht eindeutig, Tag nicht veröffentlicht, ausgenommen), erscheint der vorhandene Club-Dienst als „➖ entfällt? – Grund“ mit Standard „behalten“. Hinweis und Abruf nur im Register Sollplan.
- „Übernehmen“ legt Entwürfe mit `planningSource: 'club_import'` und `sourceImportKey` an, ändert/entfernt nur Club-Dienste auf dem normalen Weg (`K.mutations.saveShift`/`deleteShift`), als eine Einheit mit Rücknahme bei Fehlern, und bestätigt danach an die Club-App. „Verwerfen“ ändert nichts. Pause nach DP2-Regel (Pausenvorschlag).
- Veröffentlichung an PC-Manager/Kasse unverändert (Auto-Sync, `kc_dp_plan_publish`).
- Neuer Test `tools/test-club-soll-inbox.mjs` (in `npm run test:smoke`).

## Build 320 RC – Ganze Sollbalken verschieben

Verschieben erhält die Dienstdauer, auch an Tagesgrenzen. Kein stilles Kürzen an gespeicherten Kann-Grenzen. Außerhalb der Kann-Zeit erfordert das Ablegen eine ausdrückliche Bestätigung, ohne Wünsche zu ändern; Überschneidungs- und Rechteprüfung bleiben aktiv. Randgriffe ändern weiterhin die Dauer.

## Build 319 RC – Einheitliche Personenampel in Soll und Ist

Gleichzeitige Personen statt Schichtdatensätze zählen. Stunden bei Beginn, Ende und Pausen aufteilen; Gesamtampel ausschließlich nach Gesamtbedarf. V/H/B separat und mit denselben Anzeigeoptionen wie im Wunschplan. Bildschirm, Vorschau und Matrixdruck verwenden dieselbe Auswertung. Keine Änderung an Planungsdaten.

## Build 318 RC – V/H/B ausblenden und Bereichsfarben zuschalten

- Zwei gemerkte Anzeige-Schalter neben der Bereitschafts-Schaltfläche: V/H/B ein-/ausblenden und Bereiche separat farbig prüfen.
- Gesamtampel bleibt rein personenabhängig. Ein gemeinsamer B-Pool wird bei der Bereichsprüfung nur einmal verwendet; keine Dienstzuweisung.
- PDF berücksichtigt die gewählte Ansicht.

## Build 317 RC – Personenampel nach Gesamtanzahl

- Rot = weniger, Grün = genau passend, Gelb = mehr Personen als Gesamtbedarf. V/H/B-Verteilung beeinflusst die Ampel nicht.
- Kann-/Bedarf-Zeile und Gesamtbewertung färben sich entsprechend; Reserve und Bereitschaft bleiben separat.
- Browser prüft sichtbare CSS-Farbwechsel bei geänderter Personenanzahl. PDF-Legende angepasst.

## Build 316 RC – Besetzungsstatistik ohne irreführende Bereichslücken

- Gemeinsamer B-Pool, jede Person einmal, Reserve getrennt. Rot nur bei tatsächlicher Nichtabdeckbarkeit; gelb für offene Zuteilung oder Vorbehalt.
- Teilzeiten, Sperren und ausdrücklich gemeldete Bereitschaft werden korrekt berücksichtigt. Details pro Zeitabschnitt per Klick.
- PDF unter dem Wunschplan verwendet dieselbe Statistik. Bedarfszahlen und Dienstzeiten werden nicht verändert.

## Build 315 RC – Wetter und Bühnenprogramm laden

- Wettervorhersagen für Werne und freigegebenes Tagesprogramm werden unabhängig vom Personenabgleich geladen.
- Stundenwetter, Programmstatus, fehlende Endzeiten und Aktualisieren-Knopf unter Bedarf.
- Bedarfszahlen, Dienstzeiten und offene Eingaben bleiben beim Abruf erhalten. Programmfreigabe im PC-Manager mit vorhandenem serverseitigem Versionsschutz.

## Build 314 RC – Update-Dienst ohne blockierende Wartung

- Aktivierung wartet nicht mehr auf Netzwerk-Downloads oder Cachewartung. Der vorhandene geprüfte Programmstand bleibt bis zum bestätigten Wechsel erhalten.
- Regression: Update aus vorhandenem Cache auch bei nicht erreichbarem Manifest; neun verschlüsselte Wunschdatensätze bleiben erhalten.

## Build 313 RC – Geprüfte Planübernahmen und gemeinsames Stempelbuch

- Neues gemeinsames Stempelbuch für App- und Kassenzeiten, unvollständige Paare, Quellenhinweise und explizite Prüfung spontaner Einsätze.
- Importquittung erst nach bestätigter zentraler Speicherung.
- Sollzeiten lassen sich nicht als Istbuchung speichern. Istzeiten kommen weiterhin aus Erfassung, Kassenimport oder geprüften Rückmeldungen.
- Die Sammelübernahme übernimmt nur Wunschzeiten ohne Warnung und blockiert mehr als acht Stunden am Stück.
- Die Update-Prüfung unterscheidet lokale Vorschau und installierten Webstand.

## Build 310 RC · Planungsstände sparsam speichern (13.11.2026)

- Der zentrale Planungsstand wird vor dem Verschlüsseln gepackt (gzip, Format `KC_SECURE_SYNC_V2`, Packmerkmal in den geprüften Zusatzdaten). Ältere Fassungen (V1) bleiben lesbar; Browser ohne `CompressionStream` speichern wie bisher ungepackt.
- Schnelle Änderungsfolgen werden gebündelt: Liegt die letzte Speicherung weniger als 20 s zurück, sammelt DP2 kurz (3 s Ruhe, höchstens 12 s) und speichert einen Stand. Einzelne Änderungen speichern sofort; beim Verlassen der Seite endet die Pause sofort.
- Anlass: Am 12.11.2026 entstanden 78 volle Fassungen (je 1,4–1,7 MB) an einem Abend. Die Wünsche der Mitglieder (Club-App-Eingang) sind davon nicht betroffen.
- Neuer Test `tools/test-speichern-sparsam.mjs` (in `npm run test:smoke`).

## Build 309 RC · Weniger Datenbankanfragen

- Hintergrundabgleich und technische Verkehrsmeldungen gebündelt, unveränderte Sollpläne seltener an den PC Manager gesendet.
- Kleinere Datei für die Original-Kochmütze.

## Build 308 RC · 08.11.2026

Istplan-Abschluss erreicht die Club App: `kc_dp_days_publish` schickt je Tageszeile `istStatus` ('closed'|'open') und `istClosedAt` (aus dem Abschlusszeitpunkt; Tage bis einschließlich zum Abschlussdatum in Europe/Berlin gelten als abgeschlossen). Abschließen und Wiederöffnen veröffentlichen die Tage sofort neu; ein Fehler dabei bricht den Abschluss nicht ab, der Auto-Sync holt es nach. Die Club App liest `payload->>istStatus` und fragt für abgeschlossene Tage nicht mehr nach Ist-Zeiten. 5-Minuten-Abruf der Ist-Rückmeldungen bleibt.

## Build 307 RC · 08.11.2026

Ist-Rückmeldung nach dem Dienst (Vorgabe Hansi): Die Club App fragt nach jedem geplanten Dienst, ob die Sollzeit als Ist übernommen wird. DP2 liest die Antworten ausschließlich über `kc_dp_rueckmeldungen_liste` und entscheidet über `kc_dp_rueckmeldung_entscheiden`. „Passt“ und kleine Abweichungen zählen sofort (Quelle `self_confirm`/`self_change`, Original = Soll), Abweichungen ab 15 Minuten, „nicht da“ und Buchungskorrekturen bestätigt der Planer (Ablehnung nur mit Grund). Je Rückmeldung genau eine Ist-Zeit; neue Version aktualisiert sie. Planer-Korrektur, Kasse/Stempeluhr/Import haben Vorrang, ein späterer Import legt die Selbstauskunft still. Bestätigtes „nicht da“ gilt nicht als fehlende Buchung. Kontoauszug zeigt ✅ bestätigt, ✏️ geändert, ⏳ wartet (nicht in der Summe), 🚫 nicht da, ❌ abgelehnt und ⏳ keine Antwort; Summen nur aus gezählten Ist-Zeiten. Neuer Planer-Dialog „Ist-Rückmeldungen der Mitglieder“ mit Auswertung „Stimmung & Besetzung“ je Tag und Bereich; Abholen im Auto-Sync höchstens alle 5 Minuten. Keine Migration in DP2 (Tabelle und RPCs im Club-App-Repo).

## Build 306 RC · 30.10.2026

Schreibfreigabe im Backend unabhängig von der Auswahl für tägliche Neon-Snapshots prüfen; bestehende Spar-Einstellung beibehalten. Planerrechte, Verschlüsselung, Versionsvergleich und Übernahmebelege bleiben unverändert. Die beiden ausgeschiedenen Testkennungen werden auch über ihre alten Alias-IDs nicht erneut als planbare Personen angelegt. Reale Wünsche und Bedarfsmatrix werden durch das Programmupdate nicht migriert.

## Build 305 RC · 29.10.2026

Mitgliederabgleich: gelöschte oder stornierte historische Zeilen zählen nicht mehr als aktive Personenverweise. Dadurch können veraltete lokale Kennungen aus gelöschten Einträgen den Club-App-Eingang nicht blockieren. Aktive unbekannte Personen blockieren weiterhin; keine Datensätze löschen oder umschlüsseln.

## Build 304 RC · 23.10.2026

Update mit vollständigem Dateiumfang prüfen: wartenden Worker ausdrücklich aktivieren, Cache-Vollständigkeit über ein gemeinsames Dateiverzeichnis statt einzelner Cache-Lesezugriffe prüfen. Laufende Aktivierung bei verlorener Antwort begrenzt nachverfolgen. Eigenständige Reparaturseite lädt die Update-Funktion ohne alten Programmcache und führt nach Erfolg zurück zu DP2. Keine Planungsdaten öffnen oder ändern.

## Build 303 RC · 23.10.2026

Bedarfsübersicht im PDF mit jedem Stundenbereich einzeln und wiederholten Bedarfszahlen statt Zusammenfassung gleicher Werte. Längere gespeicherte Zeiträume stündlich aufteilen, Teilstunden erhalten. Vollständige Tage nach Möglichkeit in einer Spalte halten; zusätzliche Seiten statt schmalerer Spalten. Tages- und Gesamtsummen unverändert, ausschließlich bestätigten gespeicherten Stand lesend verwenden.

## Build 302 RC · 23.10.2026

Update-Aktivierung: alten Worker ausdrücklich durch die aktuelle Registrierung ersetzen und das Protokoll vor dem Umschalten prüfen. Aktivierungsbeleg mit Cache und Vorgangskennung; verlorene Antwort anhand des eigenen gespeicherten Belegs prüfen. Bestätigung vor nichtkritischer Cache-Bereinigung senden. Fehlerbericht um tatsächliche Builds und Worker-Kennung erweitern. Keine Planungsdatenmigration.

## Build 301 RC · 23.10.2026

Bedarfsmatrix als PDF: Auswahl zwischen kompakter Gesamtübersicht und Tagesblättern, für alle, den aktuellen oder bestimmte Tage. Gleiche benachbarte Werte in der Übersicht zusammenfassen, Tages- und Gesamtsummen als Personalstunden. A4 quer mit Original-Logo, CD-Kopf und Fuß auf jeder Seite; Fortsetzung ohne abgeschnittene Zeilen. Im Arbeitsmodus ausschließlich bestätigten Supabase-Stand lesend verwenden; bei offenen Übertragungen oder verändertem Serverstand Druck blockieren. Keine Planungsdaten ändern.

## Build 300 RC · 23.10.2026

Planungsdaten für den Arbeitsmodus auf Supabase als führenden Speicher umstellen: verschlüsselte, versionierte Revisionen, atomarer Versionsvergleich, eigene Wiederholungsbelege. IndexedDB dient für neue Planungsänderungen nur als Ausfallsicherung; technische Anmeldedaten bleiben lokal. Umstellung mit geprüftem Ausgangsstand und ausdrücklicher Konfliktentscheidung. Neue Tabelle in Supabase und Neon vorbereitet und ins Sicherungsregister aufgenommen. Club-App-Eingänge erst nach zentraler Speicherbestätigung quittieren. Große verschlüsselte Datenpakete ohne Base64-Aufruflimit; tatsächliche Buildnummer im Kopf anzeigen.

## Build 299 RC · 21.10.2026

Konfliktfenster nach Datenmodell und Anwendung laden; Namespace auch bei frühem Laden sicher initialisieren. Reihenfolge im Test geprüft.

## Build 298 RC · 21.10.2026

Synchronisationskonflikte je Datensatz vergleichen und ausdrücklich entscheiden. Aktuelle lokale Werte statt alter Konfliktkopien verwenden; überholte Warteschlangenaufträge protokolliert stilllegen, damit sie Entscheidungen nicht erneut blockieren.

## Build 297 RC · 21.10.2026

Startschutz: keine Gesamtspeicherung und kein automatischer Manager-/Planabgleich vor vollständiger Wiederherstellung der Planungsdaten. Bedarfstag wird als ein vollständiger Vorgang übertragen; Rückmeldung unterscheidet lokale Sicherung und Supabase-Bestätigung.

## Build 296 RC · 21.10.2026

Bestätigte Bedarfswerte zusätzlich verschlüsselt sichern, beim Start wiederherstellen und gegen stilles Ersetzen durch abweichende Cloud-Matrizen schützen. Speicherbestätigung prüft die tatsächlich zurückgelesenen Werte.

## Build 295 RC · 21.10.2026

Bedarfsbearbeitung: Kästchen „Wie vor“ ab der zweiten Stundenzeile übernimmt einmalig Gesamt, Vorne und Hinten aus der vorigen Zeile. Fingertaugliche Bedienfläche; manuelle Änderungen entfernen den Haken.

## Build 294 RC · 21.10.2026

Bedarf speichern ordnet Zeilen anhand Datum und Zeitabschnitt statt Listenposition zu. Alle Eingaben werden vor dem ersten Schreiben geprüft; bei Fehlern bleibt der Editor offen.

## Build 293 RC · 21.10.2026

Bedarfsmatrix ergänzt fehlende Stunden bei erweitertem Tagesfenster. Bestehende Bedarfswerte bleiben erhalten.

## Build 263 RC – Klappbereiche wie in der Club-App (07.10.2026)

- Gemeinsamer Baustein: Schloss, Drehpfeil, gemerkter Zustand und „▴ Zuklappen“; Fingerflächen mindestens 42px.
- Mitgliederbereiche: Hilfe, Anzeige, Tage, Tagesübersicht, Unterbrechungen, Team-Sperrtage, Besetzung, Alternativen, Wunschschritt, Mehr anzeigen, Freundeszeiten und Bemerkungen.
- Twinkeys Kalendersteuerung respektiert Feststellung und überschreibt keine gemerkte Benutzerwahl. Keine Änderung an Datenformat oder Versand.
- Browserprüfungen für Feststellung, Neuladen, blockierten Speicher und den bestehenden Twinkey-Ablauf. Details: docs/BUILD-263-KLAPPBEREICHE.md.

## Build 262 RC – persönliche Handschrift-Ziffern (06.10.2026)

- Handschriftprofile: einzelne Ziffern aus PNG/JPG anlernen, prüfen, verschlüsselt speichern und exportieren/importieren. Foto-Erkennung berücksichtigt passende persönliche Ziffernvorlagen; widersprüchliche Ergebnisse bleiben unsicher.
- Bestehende Matrix-OCR und manuelle Prüfung bleiben erhalten. Keine automatische Übernahme, kein Buchstaben-/Freitexttraining. Klaus-Profil wird getrennt bereitgestellt, nicht öffentlich in den Programmdateien verteilt.

## Build 261 RC – KC-DP-PK-GRAFIK (06.10.2026)

- Personenkonto: standardmäßig zusätzliche Grafikseite je Person mit Tagesstunden, Gesamtbalken und Zeitspuren; im Druckdialog abschaltbar. Tabellen und Auswertung bleiben unverändert.
- Fehlende Buchungen sind schraffiert und als „fehlt“ markiert; Ist-Gesamtdifferenzen bleiben dann offen. Ohne Wunsch erscheint ein Hinweis, ohne erfundene Stunden.
- Mehr als 14 aktive Tage werden auf weitere Grafikseiten verteilt. Seitenzählung, QR und Schwarz-Weiß-Lesbarkeit bleiben erhalten. Keine Plandaten verändert.

## Build 260 RC – 06.10.2026

KC-DP-WUNSCH-SPERRE-OPTIONAL und KC-DP-TWINKEY-KLAPPBEREICHE: Tagesfrage Ja/Nein/Unbekannt, freiwillige Unterbrechungen innerhalb der Kann-Zeit, vorhandene Sperrzeiten unverändert. Zehn Tageskacheln in zwei Spalten, zugeklappte Zeitübersicht, Sprung zur Eingabe und Andere Tage mit Entwurfsprüfung. Details: docs/BUILD-260-TWINKEY-OPTIONAL.md.

## Build 259 RC – 02.10.2026

Abgleich mit dem vollständigen Auftrag: KC-DP-TWINKEY-SPERRTAG-OHNE-BEREITSCHAFT und KC-DP-TWINKEY-VERSANDMELDUNG. Sperrtage ohne Bereitschaftszeile und mit zentraler Bereinigung alter Daten beim Speichern. Versanddialog erst am endgültigen Ausstieg; genauer Fehlertext. Details: docs/BUILD-259-AUFTRAGSABGLEICH.md.

## Build 258 RC – 02.10.2026

Ganzer Sperrtag entfernt Bereitschaft mit Hinweis. Erfolgsmeldung beim Abschluss nur nach bestätigtem Versand, bleibt bis OK stehen; bei Fehlern bleiben Angaben erhalten und der Abschluss kann erneut versucht werden. Details: docs/BUILD-258-TWINKEY-VERSAND.md.

# Build 257 RC – Twinkey übersichtlicher (02.10.2026)

KC-DP-TWINKEY-EINFACH, zweiter Schritt (Wunsch Hansi vor Wilfrieds Live-Test): Sperr-Frage mit drei klaren Antworten („✓ Ich kann an diesem Tag“, „Ganzer Tag gesperrt“, „Nur zeitweise gesperrt“) – „Weiter“ ist ohne Antwort gesperrt; nur noch ein „Zurück“ je Schritt; „Bisherige Besetzung anzeigen“ nur noch bei der Wunschzeit als Link; Tageszusammenfassung zeigt zuerst die Einträge des Tages, Stundenüberblick/Durchschnitt/Drucken zugeklappt; Tageskacheln kompakt (Mi., 2.12. · Aufbau · 08:00–18:00) mit Statusfarbe grün/gelb/grau; „Überspringen“ auf dem Willkommensbildschirm entfällt (doppelt zu „Ohne Assistent“, das jetzt auch den Ton abschaltet); „Jetzt beenden“ statt überlaufendem „Ohne Übersicht beenden“. Begriffe (Kann-Zeit)/(Wunschzeit) bleiben wie auf Papiermatrix und Excel. Details: docs/BUILD-257-TWINKEY-UEBERSICHT.md.

# Build 256 RC – Twinkey einfacher und fehlersicher (02.10.2026)

KC-DP-TWINKEY-EINFACH (Wunsch Hansi nach UX-Prüfung des Club-App-Wegs): Tagesliste zeigt „x von 13 Tagen fertig“ und einen Knopf zum nächsten offenen Tag; nach dem Speichern geht es direkt zum nächsten offenen Tag. „Fertig“ fragt nach, wenn noch Tage ohne fertige Angabe sind. Kann-Zeit ist nicht mehr mit dem ganzen Tag vorausgefüllt (bewusst per „Ganze freie Zeit übernehmen“ oder Von/Bis). Bei der Wunschzeit ist „Weiter“ gesperrt, bis eine der drei Möglichkeiten gewählt ist. Beim Antippen eines Tages erscheint „Diesen Tag eintragen“/„Angaben bearbeiten“ sofort sichtbar. Details: docs/BUILD-256-TWINKEY-EINFACH.md.

# Build 255 RC – Reservierter Club-App-Wunscheingang (02.10.2026)

Reservierung vor lokalem Eintragen, Bestätigung mit gespeichertem Token, Wiederanlauf anhand des eigenen Serverbelegs und Rückrollen bei verlorener Reservierung. Direkte Tagesangaben werden weiter vor dem Überschreiben verglichen; fremde Reservierung wird sichtbar und nicht als Erfolg gemeldet. Kollegenfreigaben bleiben Serverdaten. Details und noch offene Freigabetests: docs/BUILD-255-WUNSCH-SPERRE.md.

# Build 250 RC – Club-App-Schnittstelle (30.09.2026)

Tagesrahmen/Bedarfe als vollständigen Snapshot veröffentlichen; personengebundene Club-App-Wünsche über vorhandene RPCs prüfen, ersetzen und quittieren. Direkt in DP2 erfasste Wünsche bleiben erhalten. Bereitschaft, Nur-wenn-nötig und Twinkeys Fertig-Signatur werden übernommen. Wiederanlauf, veraltete Revision und Rollback sind abgedeckt.

Event-ID-Fallback für Istzeiten: KC-WM-2026. Status und Probleme im E-Mail-Center. Zentraler Versionsvertrag: release-version.json.

RC, nicht FINAL: Live-Handtest und zentrale Kollegenfreigabe offen; Details und Backend-Übergabe in docs/BUILD-250-CLUB-APP.md. Keine produktiven Schreibtests oder Datenbankänderungen.
