# Projektstatus – HomeAssistant

**Stand: 2026-10-24**

## Bestätigt
- Das bestehende Projekt-Repository ist `fab242/HomeAssistant`.
- Eine grundlegende KI-Projektdokumentation wird über einen eigenen Onboarding-PR vorgeschlagen.

## Noch offen
- Aktueller fachlicher Entwicklungsstand: aus der vorhandenen Projektarbeit prüfen und hier dokumentieren.
- Schreibfähigkeit von ChatGPT/Codex und Claude/Claude Code für dieses Repository testen.

## Arbeitsweise
Nur bestätigte Änderungen und überprüfte Commits/PRs als erledigt markieren. Diese Datei ist keine automatisch erzeugte Live-Statusanzeige.

## Home Flex – System-Popup (24.10.2026)
- In der **laufenden Home-Assistant-Instanz** wurde das System-Kontextmenü über eine registrierte Lovelace-Modulressource auf ein responsives Neumorph-Kachel-Layout umgestellt.
- Acht Live-Kacheln: CPU, RAM, Datenträger, CPU-Temperatur, Core/Versionen, Netzwerk, Backup, Updates; dazu Betriebszeit-Chip und vier Verlaufsdiagramme.
- Der bereits vorhandene schwebende System-Button und seine Position wurden nicht geändert. Die Unterseite `dashboard-home-flex/system` blieb leer.
- Über HA-MCP geprüft: Ressource aktualisiert (Version 1.1.0), acht Kacheln und vier Diagramme vorhanden; Dashboard-Konfiguration unverändert.
- **Grenze:** Die Änderung liegt direkt in Home Assistant, nicht als versionierte Dashboard-Datei in GitHub. Eine visuelle Browserprüfung steht noch aus, da HA-Screenshots deaktiviert sind.

## Home Flex – Baseline v1 (26.10.2026)
- Vollständige Konfiguration des laufenden Storage-Dashboards `dashboard-home-flex` über die Home-Assistant-API gelesen: **15 Ansichten**, Konfigurations-Hash `d94d4e4246503105`.
- Der Export wird unter `home-flex/dashboard.json` auf einem eigenen Git-Branch per Pull Request vorgeschlagen; **kein Merge in `main`**, keine Änderung am laufenden Home Assistant.
- **6 Inline-Module** geprüft, davon **5** erstmals unter `home-flex/resources/inline/` übernommen; das sechste (neumorphe Dialoge) entspricht exakt der bereits versionierten Datei `home-flex/dialogs/home-flex-neumorphic-dialogs.js`.
- **2** lokale Home-Flex-JavaScript-Dateien aus `www/` versioniert. Metadaten von **102** instanzweit registrierten Lovelace-Ressourcen und **28** im Dashboard vorkommenden Custom-Kartentypen im Manifest dokumentiert.
- JSON-Vollständigkeit, JavaScript-Syntax und typische Geheimnis-/E-Mail-Muster vor dem Commit geprüft. Visuelle Prüfung und Live-Einspielung sind weiterhin offen; HACS-/Fremdmodule und Laufzeitbilder wurden nicht kopiert.

## Home Flex – Bildschirmschoner (29.10.2026)
- Auf Branch `feature/home-flex-bildschirmschoner` (Pull Request, **nicht gemergt**): neues Modul `home-flex/resources/local/home-flex-screensaver.js` v1.0.0 und `home-flex-ring.js` v1.4.0 (kleine, abwärtskompatible Schnittstelle `window.homeFlexRing.setFullscreen`).
- Verhalten: Start nach einstellbarer Ruhezeit (Standard 10 Min., 0 = aus, pro Gerät im Browser gespeichert, Einstellung über Mond-Knopf unten links); zeigt den aktuellen Hintergrund (animierter Ring + konfigurierte Hintergrundfarbe); läuft **nicht auf dem Handy** (kürzere Bildschirmseite < 600 px) und nur unter `/dashboard-home-flex`; erste Berührung beendet ihn, ohne darunterliegende Kacheln auszulösen.
- Geprüft: JavaScript-Syntax und Logiktests mit Attrappen (Startzeit, Zurücksetzen bei Aktivität, Handy-Sperre, Aus, Standardwert, Wecken).
- **Nicht geprüft:** Verhalten im echten Browser/Dashboard. **Nichts in der laufenden HA-Instanz geändert**; Ressource nicht kopiert oder registriert.

## Home Flex – Bildschirmschoner live und Abdunkeln (29.10.2026)
- **In der laufenden HA-Instanz eingespielt (nach Freigabe, per HA-MCP):** `www/home-flex-ring.js` v1.4.0 (9505 Byte) und `www/home-flex-screensaver.js` v1.0.0 (8491 Byte), Größen mit `main` identisch. Ring-Ressource `c2db17d7…` auf `/local/home-flex-ring.js?v=1.4.0` umgestellt, Schoner als `/local/home-flex-screensaver.js?v=1.0.0` neu registriert (Ressourcen jetzt 103, vorher 102). Sicherung der alten Ring-Datei: `www/home-flex-ring.v1.3.0.bak.js`. Dashboard-Konfiguration und andere Ressourcen unverändert; kein HA-Neustart.
- **Historischer Stand vom 29.10.2026:** Echtes Browser-Verhalten war damals nicht geprüft (vollständiges Dashboard-Neuladen nötig). Die damaligen Angaben zu `main` (v1.0.0) und zum offenen v1.1.0-PR sind überholt; spätere GitHub-Merges sind unten dokumentiert. Daraus folgt **keine** bestätigte Einspielung neuerer Versionen in die laufende HA-Instanz; deren aktueller Versionsstand wurde hier nicht live geprüft.
- Neu im PR: Schoner v1.1.0 – nach 2 Minuten Schoner zusätzlich abdunkeln (Standard 35 %, wählbar Aus/60 %/35 %, pro Gerät). Logiktests mit Attrappen bestanden.

## Home Flex – Schoner v1.1.1: Mond-Knopf in der Kopfleiste (29.10.2026)
- Auf Nutzerwunsch (Überlagerung mit einem anderen Knopf unten links): Mond-Knopf nun in der Home-Assistant-Kopfleiste direkt links neben dem „+“ (Erkennung über Symbol-Pfad bzw. Beschriftung). Rückfall: fest oben rechts links neben dem System-Knopf. Einstellfeld öffnet unter dem Knopf.
- Behoben: Klick auf eine Auswahl im Einstellfeld schloss das Feld und warf einen Fehler (v1.0.0/v1.1.0).
- Logiktests mit Attrappen bestanden (Kopfleiste gefunden, Rückfall, Feld offen/zu, Handy ohne Knopf). **Nicht** im echten Browser geprüft; Kopfleisten-Aufbau von Home Assistant ist ein Innenaufbau und kann sich ändern.

## Home Flex – Schoner v1.1.2: Mond-Knopf bleibt stehen (29.10.2026)
- Meldung des Nutzers: Knopf in der Kopfleiste verschwand nach wenigen Sekunden. Vermutete Ursache (nicht im Browser bestätigt): Home Assistant baut die Kopfleiste neu auf und verwirft das eingefügte Element; das 5-s-Intervall setzte es erst verzögert zurück.
- Änderung: MutationObserver auf der Kopfleiste setzt denselben Knopf sofort wieder ein (Einstellfeld bleibt offen); Wechsel in den Rückfall (fest oben rechts) erst nach 10 s ohne „+“. Logiktests mit Attrappen bestanden, **nicht** im echten Browser geprüft.

## Home Flex – Schoner v1.1.3: Mond-Knopf sichtbar (29.10.2026)
- Ursache (im Browser gemessen, nur lesend): Der „+“ der Kopfleiste ist in Home Assistant der Auslöser (`slot="trigger"`) eines `ha-dropdown`. Der Mond wurde bisher in dieses Menü eingefügt und war dort unsichtbar (0×0 px) – seit v1.1.1.
- Änderung: Anker ist jetzt das `ha-dropdown`; der Mond sitzt direkt davor in der Kopfleiste. Im geladenen Dashboard per Einzeltest geprüft: sichtbar, 48×48 px, unmittelbar links neben dem „+“ (Testelement danach entfernt). Logiktests mit Attrappen bestanden.

## Home Flex – Schoner v1.1.4: Sofort-Start (29.10.2026)
- Neu: Knopf „Jetzt starten“ oben im Einstellfeld (Mond-Knopf). Startet den Schoner sofort, auch bei Einstellung „Aus“. Der eigene Klick weckt ihn nicht (300 ms Schonfrist); danach weckt jede Eingabe wie gewohnt. Auf dem Handy weiterhin inaktiv.
- Logiktests mit Attrappen bestanden (Sofortstart bei „Aus“, Startklick weckt nicht, danach Wecken). Echter Start im Browser: siehe Live-Prüfung unten bzw. NEXT_STEPS.

## Home Flex – Schoner v1.1.5 / Ring v1.4.1: heller Schoner-Hintergrund (29.10.2026)
- Meldung: Schoner erschien auf dem Gerät des Nutzers schwarz statt weiß. Ursache (aus dem Code, nicht gemessen): Der Hintergrund wurde aus dem Theme des Browsers gelesen (`--lovelace-background` bzw. `--primary-background-color`); im Dunkelmodus ergibt das Dunkel.
- Änderung: Schoner übergibt einen festen hellen Hintergrund `#e9edf1` (Dashboard-Weiß) an `setFullscreen(on, bg)`; Ring v1.4.1 nimmt den optionalen Parameter (ohne Angabe wie bisher). Auch der Ersatz-Hintergrund ohne Ring ist fest hell. Das Dashboard selbst bleibt unverändert; Abdunkeln nach 2 Minuten bleibt.
- Logiktests mit Attrappen bestanden. Anzeige im Dunkelmodus nicht nachgestellt.

## Home Flex – Schoner v1.1.6: Mond-Knopf neben dem System-Knopf (29.10.2026)
- Auf Nutzerwunsch: Der Mond-Knopf sitzt nicht mehr in der Kopfleiste, sondern direkt links neben dem festen System-Knopf (`#home-flex-system-floating-button`, 40×40 px): gleiche Höhe und Größe, 8 px Abstand; Position wird aus der Lage des System-Knopfs berechnet (Takt 5 s, Größenänderung, Seitenwechsel). Ohne System-Knopf feste Standardposition oben rechts.
- Die Kopfleisten-Logik (ha-dropdown, MutationObserver) ist entfernt. Logiktests mit Attrappen bestanden. Zwei veraltete Aussagen („v1.1.0 nur im PR/nicht in HA“) sind als überholt markiert.

## Home Flex – System-Knopf v1.1.1 / Schoner v1.1.7: Knöpfe kleiner (29.10.2026)
- Auf Nutzerwunsch: System-Knopf und Mond-Knopf gleich groß, 32×32 px statt 40×40 px (Symbole 16 bzw. 18 px), damit der Mond nicht an den „Auto“-Reiter der Dashboard-Kopfzeile stößt. System-Knopf bleibt rechts verankert; der Mond folgt ihm mit 8 px Abstand.
- System-Knopf liegt als Inline-Ressource in HA (Quelle `home-flex/resources/inline/home-flex-system-button.js`); nur Größenwerte geändert.

## Home Flex – System-Knopf v1.1.2 / Schoner v1.1.8: Knöpfe 4 px höher (29.10.2026)
- Auf Nutzerwunsch: beide Knöpfe mittig zwischen schwarzer Kopfleiste und Reiterzeile. System-Knopf jetzt 8 px statt 12 px unter der Kopfleiste (Wert aus Screenshot geschätzt); der Mond folgt automatisch. Ersatzposition des Monds ebenfalls 8 px.

## Home Flex – Schoner v1.2.0: Musik-Anzeige (29.10.2026)
- Neu: Spielt `media_player.spotify_flex_player` (wie Spotify Flex Flow Card), zeigt der Schoner mittig eine neumorphe Karte: Cover, Titel, Künstler, Album, dezenter Fortschrittsbalken mit verstrichener Zeit und Restzeit (sekündlich aus `media_position`/`media_position_updated_at` hochgerechnet). Bei Pause/Stop nach 3 s ausgeblendet. Nur lesend über das `hass`-Objekt der Seite, keine Dienstaufrufe.
- Einstellfeld: „Musik anzeigen (Spotify Flex)“ An/Aus pro Gerät (Standard An). Kein Verschieben gegen Einbrennen (Nutzerentscheidung); Abdunkeln nach 2 Min. liegt über der Karte.
- Logiktests mit Attrappen bestanden (Texte, Cover, Zeiten, Pause, Wecken, idle).

## Home Flex – Schoner v1.2.1: Musik im Ring ohne Rahmen (29.10.2026)
- Auf Nutzerwunsch: Musik-Anzeige ohne eigenen Kartenhintergrund/-schatten; Cover mit weichem Neumorph-Schatten statt vertieftem Rand. Größe aus der Ring-Ellipse (rx 0,40 / ry 0,27) berechnet: Cover = 70 % der inneren Ellipsenhöhe minus Textblock (80–360 px), bei Fenstergröße neu. Beispiele: 1920×950 → Cover 247 px, 1024×768 → 178 px.

## Home Flex – Ring v1.5.0 / Schoner v1.2.2: Ring im Takt (29.10.2026)
- Ring: `setPulse(fn)` – fn() liefert 0…1; Bänder schlagen kurz weiter aus (+45 % Auslenkung, +25 % Breite) und leuchten auf. Kreisen unverändert.
- Schoner: berechnet den Schlag aus `beat_bpm`/`beat_offset_ms` (Titelposition) und `media_position` des `media_player.spotify_flex_player`; nur bei `beat_confidence` ≥ 0,3 und Wiedergabe, Abklingen 110 ms. Ohne Taktdaten kein Zucken (Standard, Nutzer hat keinen Ersatzpuls gewählt).
- Benötigt flex-lyrics-aligner 1.5.0 und Spotify Flex 1.17.4 (Taktattribute). Logiktests mit Attrappen bestanden; nicht im Browser mit echtem Takt geprüft.

## Home Flex – Ring v1.5.1 / Schoner v1.2.3: Zucken einstellbar (30.10.2026)
- Rückmeldung Nutzer: Zucken passte nicht zum Bass und war zu schwach.
- Ring: `setPulse(fn, gain)`; Ausschlag stärker (+120 % Auslenkung, +60 % Breite, +120 % Leuchten bei voller Stärke).
- Schoner: im Mond-Feld „Zucken im Takt“ Leicht/Mittel/Stark (0,35/0,65/1, Standard Stark), „Takt verschieben“ −100/−25/+25/+100 ms, „½ Schlag“ und „0“ (zurücksetzen); pro Gerät gespeichert. Abklingen 160 ms.
- „Takt einstellen“ startet den Schoner mit offenem Einstellfeld; Klicks im Feld und auf dem Mond wecken dann nicht, Mausbewegung auch nicht; Klick daneben beendet.
- Logiktests (Verschiebung, ½ Schlag, gespeicherte Stärke) bestanden.


## Home Flex – Schoner v1.2.4: Einstellmodus sauber abschließen (01.11.2026)
- GitHub-Verlauf: PR #21 ist in `main` gemergt (`a063aae`); PR #22 wurde nur in `fix/home-flex-takt-fertig` gemergt. Der damalige Übernahmebranch `port/home-flex-screensaver-v1.2.4-main` basierte auf `main` und enthielt dieselbe v1.2.4-JavaScript-Datei. **PR #23 wurde am 01.11.2026 in `main` gemergt** (Merge-Commit `f4e7828bb8a58559f76c88e65c19ce37b3949ccf`). Dadurch erfolgte keine automatische Änderung an der laufenden HA-Instanz.
- Neu: Gemeinsame Funktion `finishTuning()` beendet den Einstellmodus bei „Fertig“ und erneutem Klick auf den Mond-Knopf, ohne den laufenden Schoner zu stoppen. Das Einstellfeld schließt, der Mond-Knopf wird ausgeblendet und Maus-/Touch-Wecken funktioniert wieder. Normaler Sofortstart und Klick außerhalb bleiben unverändert.
- Versionskopf des Schonermoduls auf **v1.2.4** angehoben; Ring bleibt bei **v1.5.1**. Die Ressourcen-URL `?v=1.2.4` war für eine gesondert freizugebende HA-Einspielung geplant; ob sie live verwendet wurde, ist hier nicht bestätigt. Bei einer künftig freigegebenen Einspielung ist die dann aktuelle Quellversion zu verwenden.
- Prüfung: JavaScript-Syntaxprüfung erfolgreich; ursprünglich **17/17**, bei der Übernahme erneut **22/22 isolierte DOM-/Ereignis-Regressionstests bestanden** (Normalmenü, „Fertig“, erneuter Mond-Klick, Taktänderung, Aufwecken über Klick/Maus/Touch, Start-Schutzfrist, Sofortstart bei „Aus“, Mobil-/Dashboard-Sperre und Fallback ohne Ring). Keine echte Browser-Live-Abnahme durchgeführt; eine HA-Einspielung von v1.2.4 ist für diesen Arbeitsschritt weder erfolgt noch als aktueller Live-Stand verifiziert.

## Home Flex – Schoner v1.3.0: separate Ambient-Seidenlinien und Uhr (Entwicklung 01.11.2026)
- Basis: `main` zum Entwicklungsbeginn `f4e7828bb8a58559f76c88e65c19ce37b3949ccf` (PR #23 bereits gemergt); neuer Arbeitsbranch `feature/home-flex-ambient-silk-clock-v1.3.0`.
- Ausschließlich `home-flex/resources/local/home-flex-screensaver.js` erweitert: vier transparente, offene Seidenbögen auf eigenem Canvas und lokale Uhrzeit `HH:mm` im Ring. Seidenlinien mit 12-s-periodischer Sinusphase, kein Zurücksetzen oder erneutes Erzeugen im laufenden Betrieb, begrenzt auf 20 FPS und DPR max. 1,5. Kein Partikeleffekt. Uhr und Linien bei Spotify-Wiedergabe ausgeblendet; nach Pause/Stop mit bisherigem 3-s-Aufschub zurück.
- Originalring `home-flex/resources/local/home-flex-ring.js` v1.5.1 **nicht geändert** (Blob-SHA `4266fe7edea095c89509f415e1830a85a7ef5d67`). Aktive Zusatzebene nur bei funktionsfähigem Ring; bestehender Fallback unverändert. Abdunklung liegt darüber, Eingaben werden durch `pointer-events:none` nicht abgefangen. Reduzierte Bewegung zeigt die Zusatzlinien statisch.
- Prüfstand: JavaScript-Syntax erfolgreich, 18/18 Strukturchecks; 19 erfolgreich simulierte DOM-/Zustandsprüfungen (Musik, Pausenfrist, Uhr, Fallback, Wecken, Mobile-/Dashboard-Sperre, `prefers-reduced-motion`). Drei anfängliche Testattrappen-Abweichungen separat überprüft: initiale CSS-Opazität und erster Zeichenframe; 120 Zeichenlinien/Frame, periodische Koordinaten bei 0,1 s und 12,1 s identisch. Echte Tablet-/Browser- und HA-Live-Abnahme steht aus. **Während der beschriebenen Implementierung erfolgten weder Merge noch HA-Live-Aktion.**

- GitHub hat die Übernahme als **PR #24** bestätigt: https://github.com/fab242/HomeAssistant/pull/24 (`base=main`, Branch `feature/home-flex-ambient-silk-clock-v1.3.0`). **Zum Zeitpunkt der PR-Erstellung am 01.11.2026:** PR offen, kein Merge und kein HA-Deployment. Dies ist eine historische Statusangabe, keine automatische Anzeige des späteren PR-Zustands.

## Home Flex – Schoner v1.3.0: Squash-Merge, HA-Einspielung und Tablet-Abnahme (01.11.2026)
- **GitHub:** PR #24 (https://github.com/fab242/HomeAssistant/pull/24) nach ausdrücklicher Merge-Freigabe per Squash nach `main` übernommen; Merge-Commit `4cf8111bbd62cc67d5f500c325e795d27724bcf9`. Der ursprüngliche Arbeitsbranch enthält die v1.3.0-Funktion und Dokumentation; der Originalring blieb unverändert.
- **HA-Live-Einspielung nach eigener Freigabe:** `www/home-flex-screensaver.js` von v1.2.3 auf v1.3.0 aktualisiert; Quellinhalt der Live-Datei vollständig und identisch zum GitHub-Screensaver aus dem genannten Merge-Commit verifiziert (35.640 Byte). Die bestehende Lovelace-Ressource (ID `0a830aa83af344468011c0f1f78b5736`, Typ `module`) auf `/local/home-flex-screensaver.js?v=1.3.0` gesetzt, ohne eine neue Ressource zu erzeugen (Gesamtzahl weiterhin 103).
- **Rückfallsicherung:** Bisherige v1.2.3-Datei vor dem Überschreiben unter `www/home-flex-screensaver.v1.2.3.pre-v1.3.0.bak.js` gespeichert; vollständiger Inhalt mit der alten Live-Datei identisch verifiziert (27.230 Byte). Rückfall: gesicherte Datei zurückkopieren, Ressourcen-URL wieder auf `?v=1.2.3` setzen und Browser neu laden; hierfür wäre eine erneute HA-Freigabe nötig.
- **Originalring unangetastet:** `www/home-flex-ring.js` v1.5.1 in HA bytegenau identisch mit `home-flex/resources/local/home-flex-ring.js` aus GitHub (Blob-SHA `4266fe7edea095c89509f415e1830a85a7ef5d67`); Ring-Ressource `/local/home-flex-ring.js?v=1.5.1` blieb unverändert. Dashboard-Konfiguration und weitere HA-Ressourcen wurden nicht geändert.
- **Tablet-Abnahme nach vollständigem Neuladen: 6/6 Testschritte laut Nutzerbeobachtung bestanden:** (1) Originalring, Seidenlinien und lokale Uhr korrekt angezeigt; (2) 40 Sekunden nahtlose Linienanimation ohne Sprünge/Flackern; (3) Spotify-Wiedergabe blendet Seidenlinien/Uhr aus, Musik erscheint, bei Pause Rückkehr nach ungefähr 3 Sekunden, bei Fortsetzung wieder ausgeblendet; (4) Aufwecken ohne ausgelöste Dashboard-Kachel sowie „Takt einstellen“, „Fertig“ und erneuter Mond-Klick funktionieren; (5) gleichmäßige Abdunklung nach ungefähr 2 Minuten, anschließendes Aufwecken funktioniert; (6) zehn Minuten stabiler Betrieb, Uhr aktualisiert sich, keine auffälligen Ruckler oder ungewöhnliche Erwärmung, drei Start-/Aufweckzyklen erfolgreich.
- **Prüfgrenze:** Die sechs Erfolge beruhen auf Nutzerrückmeldungen am Tablet, nicht auf automatisierten Browser-, CPU-, GPU-, Temperatur- oder Speichermessungen. Weiter offen: separate Desktop- und Mobilgeräteprüfung, `prefers-reduced-motion` im echten Browser, Verhalten außerhalb von Home Flex, Beat-Pulse mit echten Taktdaten und instrumentierte Performance-/Langzeitmessung.

## Home Flex – Schoner v1.3.0: Desktop-Browser-Abnahme (02.11.2026)
- **Desktop-Browser nach vollständigem Neuladen: 6/6 Testschritte laut Nutzerbeobachtung bestanden:** (1) Mond-Knopf korrekt neben dem System-Knopf positioniert; Zeit- und Abdunklungsoptionen sichtbar, nichts verdeckt; (2) „Jetzt starten“ funktioniert, Originalring, Seidenlinien und Uhr korrekt angezeigt, mindestens 40 Sekunden ohne Sprünge/Flackern; (3) Mausbewegung und Klick wecken ohne unbeabsichtigte Kachelaktion, „Takt einstellen“, „Fertig“ und zweiter Mond-Klick funktionieren und lassen den Schoner weiterlaufen; (4) Spotify-Wiedergabe zeigt die Musikanzeige und blendet Uhr/Seidenlinien aus, nach Pause Rückkehr nach ungefähr 3 Sekunden, Wiedergabefortsetzung funktioniert; (5) gleichmäßige Abdunklung nach ungefähr 2 Minuten, Ring, Linien und Uhr bleiben sichtbar und Dashboard nach Aufwecken wieder hell; (6) zehn Minuten flüssiger Betrieb, Uhr aktualisiert sich, keine auffälligen Browserprobleme und drei Start-/Aufweckzyklen erfolgreich.
- **Gesamtsicht Tablet + Desktop:** Tablet 6/6 (01.11.2026) und Desktop 6/6 (02.11.2026), zusammen **12/12 nutzerbestätigte Sichttestschritte**. Keine automatisierten Browser- oder Leistungsprüfungen; Desktop-Browser und Betriebssystem wurden nicht näher erfasst.
- **Weiterhin offen:** Smartphone-Sperre bei kurzer Bildschirmseite unter 600 CSS-Pixeln, Verhalten außerhalb des Home-Flex-Dashboards, `prefers-reduced-motion` im realen Browser, Beat-Pulse mit echten Taktdaten, nicht separat bestätigte Eingabewege (insbesondere Tastatur-Wecken und Touch in beiden Einstell-Abschlusswegen) sowie instrumentierte CPU-/GPU-/Speicher- und Temperaturprüfung. Die Desktop-Bestätigung schließt diese Fälle nicht ein.

## Home Flex – Schoner v1.3.0: Smartphone- und Dashboard-Abnahme (02.11.2026)
- **Smartphone und Dashboard laut Nutzerbeobachtung: 3/3 manuelle Testschritte bestanden:** (1) Nach vollständigem Neuladen des Home-Flex-Dashboards auf einem echten Smartphone kein Mond-Knopf und kein Bildschirmschoner-Einstellfeld, System-Knopf und Dashboard normal bedienbar; (2) Home Flex auf dem Smartphone bei eingeschaltetem, im Vordergrund verbleibendem Bildschirm mindestens elf Minuten beobachtet, kein automatischer Start des Home-Flex-Bildschirmschoners; (3) auf einem anderen Home-Assistant-Dashboard nach Neuladen weder Home-Flex-Mond-Knopf noch Einstellfeld sichtbar, anderes Dashboard normal nutzbar, bei Rückkehr zu Home Flex erscheint der Mond-Knopf wieder. Der dritte Test erfolgte auf einem Desktop/Tablet, nicht auf dem durch die Mobile-Sperre deaktivierten Smartphone.
- **Kumulierte Nutzer-Sichtabnahmen:** Tablet 6/6 (01.11.2026) + Desktop 6/6 (02.11.2026) + Smartphone/Dashboard 3/3 (02.11.2026) = **15/15 nutzerbestätigte manuelle Testschritte**. Keine automatisierte Funktionsabnahme und keine instrumentierte Leistungs- oder Bildschirmgrößenmessung.
- **Ungeprüft bleibt:** Automatischer Nichtstart nach längerer Inaktivität auf anderen Dashboards; exakter CSS-Pixelwert und Verhalten rund um die Mobile-Grenze von 600 CSS-Pixeln; `prefers-reduced-motion` im echten Browser, Beat-Pulse mit echten Taktdaten, Tastatur- und zusätzliche Touch-Eingabewege sowie CPU-/GPU-/Speicher-/Temperaturmessungen. Die bestandene Sichtprüfung des fehlenden Mond-Knopfs ersetzt diese Tests nicht.

## Home Flex – Schoner v1.3.0: Reduced-Motion-Abnahme im Desktop-Browser (02.11.2026)
- **Laut Nutzerbeobachtung 3/3 manuelle Testschritte bestanden:** (1) In den Browser-Entwicklertools die CSS-Medienfunktion `prefers-reduced-motion: reduce` emuliert, Home Assistant vollständig neu geladen und `matchMedia('(prefers-reduced-motion: reduce)').matches` ergab `true`; (2) bei `reduce` blieben die Seidenlinien nach manuellem Schonerstart 40 Sekunden sichtbar und vollständig statisch, die Uhr blieb sichtbar (die Animation des Originalrings war nicht Prüfgegenstand); (3) nach Umschaltung auf `no-preference` und erneutem vollständigen Neuladen animierten die Seidenlinien 40 Sekunden gleichmäßig ohne Sprünge/Flackern, Uhr und Originalring funktionierten normal.
- **Gesamtstand der Nutzer-Sichtabnahmen:** Tablet 6/6 (01.11.2026) + Desktop 6/6 (02.11.2026) + Smartphone/Dashboard 3/3 (02.11.2026) + Reduced Motion 3/3 (02.11.2026) = **18/18 nutzerbestätigte manuelle Testschritte**. Frühere Zwischenstände bleiben als historische Abnahmestände erhalten.
- **Prüfgrenze:** Nachgewiesen ist die Reduced-Motion-Funktion durch DevTools-Emulation in einem Desktop-Browser mit Neuladen, keine separat bestätigte systemweite Betriebssystem-Einstellung, andere Browser oder Umschaltung ohne Neuladen. Weiter offen: automatischer Nichtstart auf anderen Dashboards nach längerer Inaktivität, CSS-Pixel-Grenzfall der Mobile-Sperre, Beat-Pulse mit echten Taktdaten, zusätzliche Tastatur-/Touch-Wege und instrumentierte CPU-/GPU-/Speicher-/Temperaturmessungen. Kein automatisierter Test oder instrumentierter Performance-Nachweis.

## Home Flex – Schoner v1.3.0: Dashboard-Inaktivitäts-Abnahme (02.11.2026)
- **3/3 Schritte laut Nutzerbeobachtung bestanden:** (1) Automatische Startzeit am Desktop auf 5 Minuten eingestellt, ohne Änderung. (2) Anderes HA-Dashboard im selben Browser-Tab nach vollständigem Neuladen mindestens 7 Minuten sichtbar im Vordergrund und ohne Eingabe: kein Home-Flex-Schonerstart, kein Mond-Knopf; Dashboard normal. (3) Rückkehr zu Home Flex im selben Tab, vollständiges Neuladen: Mond-Knopf wieder sichtbar; nach ungefähr 5 Minuten ohne Bedienung automatischer Schonerstart mit Originalring, Seidenlinien und Uhr.
- **Gesamtstand:** Tablet 6/6 + Desktop 6/6 + Smartphone/Dashboard 3/3 + Reduced Motion 3/3 + Dashboard-Inaktivität 3/3 = **21/21 nutzerbestätigte manuelle Sichttests**. Historische Zwischenstände bleiben erhalten.
- **Prüfgrenzen:** Ein Desktop-Browser, Startzeit 5 Minuten, vollständiges Neuladen beider Dashboards, jeweils sichtbarer Vordergrund-Tab. Nicht getestet: andere Startzeiten, Dashboard-Wechsel ohne Neuladen, verborgene Tabs oder weitere Browser/Geräte. Offen bleiben Smartphone-Grenzfall, Beat-Pulse mit echten Taktdaten, weitere Tastatur-/Touch-Wege, weitere Reduced-Motion-Bedingungen und instrumentierte CPU-/GPU-/Speicher-/Temperaturmessungen. Keine automatisierte Browserprüfung.

## UniFi WAN3 – Speedtest (27.11.2026)
- Integration `unifi_wan3` in Version 0.2.0 ist im Repository unter `unifi-wan3/` abgelegt (PR #31, per Squash nach `main` gemergt) und in Home Assistant aktiv.
- Bestätigt: Button `button.unifi_wan3_speedtest` startet einen Test über die WAN3-Schnittstelle (`ui-speed test`); die Kachel „Internet“ zeigt in allen vier Home-Flex-Ansichten (Home, 15 Zoll, iPad, iPhone) auf diesen Button.
- Bestätigter Testlauf: 717,97 Mbit/s Download, 56,72 Mbit/s Upload, 31 ms Ping.
- Sensoren: `sensor.unifi_wan3_speedtest_download`, `_upload`, `_ping`, `_letzter_lauf`.
- Grenze: Die Kachel wurde nicht per Antippen im Browser geprüft, nur der Button direkt ausgelöst.
