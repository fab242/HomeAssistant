# Nächste Schritte – HomeAssistant

- [ ] Diesen Onboarding-PR prüfen und bei Zustimmung mergen.
- [ ] Reale fachliche Ziele und Rahmenbedingungen in `PROJECT.md` ergänzen.
- [ ] Bestätigten Arbeitsstand aus vorhandenen Issues, Tests und Dokumentation in `STATUS.md` ergänzen.
- [ ] Eine kleine Änderung von ChatGPT/Codex über Branch/PR verifizieren.
- [ ] Eine kleine Änderung von Claude/Claude Code über Branch/PR verifizieren.
- [ ] Nach Merge die aktuellen GitHub-Inhalte in beiden KI-Systemen erneut lesen.

## Home Flex – visuelle Abnahme
- [ ] Home Flex nach vollständigem Neuladen im Browser öffnen; System-Popup auf Desktop, iPad und iPhone prüfen (Kacheln, Statuswerte und Diagramme).
- [ ] Bestätigen, dass der schwebende System-Button weiterhin erreichbar ist und die System-Unterseite leer bleibt.
- [ ] Optional später: Lovelace-Ressource als versionierbare Projektdatei aufnehmen, ohne Zugangsdaten oder private Zustandswerte zu übernehmen.

## Home Flex – Baseline v1 (26.10.2026)
- [ ] Baseline-v1-Pull-Request prüfen; Merge nach `main` nur nach ausdrücklicher Freigabe.
- [ ] Dashboard sowie System-Popup nach Neuladen auf Desktop, iPad und iPhone visuell und funktional prüfen.
- [ ] Bei späterer Gestaltung die unveränderte Baseline `home-flex/dashboard.json` als Referenz verwenden, Änderungen differenziert testen und in Home Assistant gesondert freigeben.
- [ ] Bei Bedarf externe HACS-/Integrationsressourcen und nicht exportierte Laufzeitbilder auf ihre Wiederherstellbarkeit prüfen.

## Home Flex – Bildschirmschoner (29.10.2026)
- [ ] Pull Request prüfen; Merge nach `main` nur nach ausdrücklicher Freigabe.
- [ ] **Separate HA-Freigabe nötig:** `home-flex-ring.js` (v1.4.0) und `home-flex-screensaver.js` nach `www/` kopieren; Ressourcen `/local/home-flex-ring.js?v=1.4.0` aktualisieren und `/local/home-flex-screensaver.js?v=1.0.0` registrieren; Dashboard vollständig neu laden.
- [ ] Im Browser prüfen: Start nach 1 Min., Ring läuft vollflächig über Seitenmenü und Kopfleiste, Berührung beendet ihn ohne Kachelaktion, Mond-Knopf überdeckt keine Kachel, auf dem Handy erscheint weder Knopf noch Schoner, andere Dashboards unberührt.
- [ ] Bei OLED-Wandtablets Einbrennen beachten; ggf. später Abdunkeln ergänzen.

## Home Flex – Schoner nach Live-Einspielung (29.10.2026)
- [x] Ring v1.4.0 und Schoner v1.0.0 in HA eingespielt und Ressourcen registriert (Dateigrößen und Ressourcenliste verifiziert).
- [ ] Dashboard vollständig neu laden und im Browser prüfen (siehe Testliste oben): Ring über Seitenmenü/Kopfleiste, Wecken ohne Kachelaktion, Mond-Knopf überdeckt nichts, Handy ohne Schoner.
- [ ] PR „Abdunkeln“ prüfen; Merge nach `main` und Einspielen von Schoner v1.1.0 in HA jeweils nur nach eigener Freigabe.
- [ ] Rückbau falls nötig: Ressource `/local/home-flex-screensaver.js?v=1.0.0` löschen und Ring-Ressource auf `?v=1.3.0` mit `www/home-flex-ring.v1.3.0.bak.js` zurücksetzen.

- [ ] Browser: Sitzt der Mond links neben dem System-Knopf, öffnet das Feld darunter, funktionieren Zeit- und Abdunkel-Auswahl, überdeckt nichts? (v1.1.6); „Jetzt starten“ im Einstellfeld startet den Schoner sofort
- [ ] Browser: Musik-Karte im Schoner bei laufendem Spotify Flex prüfen (Cover, Texte, Zeiten laufen mit, Ausblenden bei Pause) (v1.2.0)
- [ ] Ring im Takt prüfen, sobald Aligner 1.5.0 und Spotify Flex 1.17.4 live sind (v1.5.0/v1.2.2).
- [ ] Mit „Takt einstellen“ (v1.2.3) passende Verschiebung finden; liegt sie bei vielen Titeln gleich, im Aligner (`LAG`) fest korrigieren (eigener Auftrag im Fremd-Repo).


## Home Flex – Schoner v1.2.4: Folge-PR zu #21 (01.11.2026)
- [x] **Historisch abgeschlossen:** v1.2.4 aus `port/home-flex-screensaver-v1.2.4-main` wurde mit PR #23 am 01.11.2026 in `main` übernommen (Merge-Commit `f4e7828bb8a58559f76c88e65c19ce37b3949ccf`). PR #21 war bereits in `main` gemergt; PR #22 nur im Zwischenbranch `fix/home-flex-takt-fertig`. GitHub-Merge bedeutet keine automatische HA-Einspielung.
- [x] **Historische v1.2.4-Live-Einspielplanung abgelöst** durch die v1.3.0-Einspielung. Eine eigenständige HA-Einspielung von v1.2.4 ist nicht bestätigt; am 01.11.2026 wurde die zuvor live ausgelesene v1.2.3 nach gesonderter Freigabe direkt auf v1.3.0 aktualisiert. Die Ringdatei v1.5.1 blieb unverändert.
- [x] **Desktop- und Tablet-Sichttests zu Start, Takt-Einstellmodus, „Fertig“, zweitem Mond-Klick, Maus-/Klick-Aufwecken sowie Ring-/Musik-/Abdunklungsfunktion:** im Rahmen der jeweils sechs gemeldeten Testschritte bestanden (Tablet 01.11., Desktop 02.11.2026); Bedienungsdetails siehe STATUS.md.
- [ ] **Noch nicht separat bestätigte Bedienungsfälle:** Tastatur-Wecken, Touch-Wecken nach beiden Abschlusswegen und genauer Abgleich der eingestellten Taktverschiebung mit echten Beats. Die Smartphone-Sperre wurde auf einem echten Smartphone visuell und durch elfminütigen Nichtstart geprüft; exakte CSS-Pixelgröße und die 600-Pixel-Grenze wurden nicht instrumentiert verifiziert.

## Home Flex – separate Seidenlinien und Uhr v1.3.0 (01.11.2026)
- [x] PR #24 aus `feature/home-flex-ambient-silk-clock-v1.3.0` gegen `main` erstellt; bestätigter Dateiumfang: ausschließlich Screensaver-JS, `home-flex/README.md`, `STATUS.md` und `NEXT_STEPS.md`.
- [x] **PR #24 nach eigener ausdrücklicher Freigabe per Squash in `main` gemergt** (`4cf8111bbd62cc67d5f500c325e795d27724bcf9`); GitHub-Mergeergebnis und vier geänderte Dateien bestätigt.
- [x] Originalring v1.5.1 im PR als bytegenau unverändert bestätigt (Blob-SHA `4266fe7edea095c89509f415e1830a85a7ef5d67`, identisch in `main` und PR).
- [x] **Tablet-Sichtprüfung laut Nutzer (01.11.2026):** Uhr und Linien korrekt, 40 Sekunden nahtlos ohne Flackern, Spotify-Übergänge einschließlich etwa 3 Sekunden Pausenfrist, Aufwecken und Einstellmodus, Abdunklung nach etwa 2 Minuten und zehnminütiger Stabilitätslauf ohne auffällige Ruckler/Erwärmung; drei Start-/Aufweckzyklen bestanden (6/6 Testschritte).
- [x] **Desktop-Browser-Abnahme laut Nutzer (02.11.2026):** Mond-Knopf und Optionen korrekt; Start, Originalring, Seidenlinien und Uhr 40 Sekunden stabil; Maus-/Klick-Aufwecken sowie „Takt einstellen“, „Fertig“ und zweiter Mond-Klick; Spotify-Übergänge; Abdunklung nach etwa zwei Minuten; zehn Minuten flüssig und drei Start-/Aufweckzyklen bestanden (6/6 Testschritte). **Gesamt: Tablet 6/6 + Desktop 6/6 = 12/12 nutzerbestätigte Sichttests**, keine technische Performance-Messung.
- [ ] **Technische Tablet-Performance** (CPU/GPU, Speicher, Temperatur) instrumentiert messen; zehnminütige Sichtprüfung ist kein Messwert.
- [x] **HA-Live-Einspielung nach gesonderter Freigabe:** `www/home-flex-screensaver.js` auf v1.3.0 aktualisiert und vollständig gegen GitHub abgeglichen; bestehende Lovelace-Ressource auf `/local/home-flex-screensaver.js?v=1.3.0` umgestellt, Browser auf dem Tablet vollständig neu geladen, Originalring v1.5.1 und dessen Ressource unverändert. Alte v1.2.3-Datei vollständig gesichert als `www/home-flex-screensaver.v1.2.3.pre-v1.3.0.bak.js`.
- [x] **Smartphone- und Dashboard-Sichtabnahme laut Nutzer (02.11.2026): 3/3 bestanden:** Auf dem Smartphone nach Neuladen kein Mond-Knopf/Einstellfeld; über elf Minuten bei aktivem Display kein Schonerstart; auf anderem Dashboard nach Neuladen kein Home-Flex-Knopf/Einstellfeld, nach Rückkehr wieder sichtbar. **Kumuliert: Tablet 6/6 + Desktop 6/6 + Smartphone/Dashboard 3/3 = 15/15 nutzerbestätigte manuelle Testschritte.**
- [x] **Reduced-Motion-Sichtabnahme laut Nutzer (02.11.2026): 3/3 bestanden:** Browser-DevTools-Emulation `prefers-reduced-motion: reduce` nach Neuladen mit `matchMedia(...).matches === true` bestätigt; Seidenlinien 40 Sekunden sichtbar und statisch, Uhr sichtbar; nach `no-preference` und erneutem Neuladen Seidenlinien 40 Sekunden flüssig animiert, Uhr und Originalring normal. **Kumuliert: Tablet 6/6 + Desktop 6/6 + Smartphone/Dashboard 3/3 + Reduced Motion 3/3 = 18/18 nutzerbestätigte manuelle Sichttests.**
- [x] **Dashboard-Inaktivitäts-Abnahme laut Nutzer (02.11.2026): 3/3 bestanden:** Automatischer Start auf 5 Minuten eingestellt (unverändert); auf einem anderen Dashboard im selben Desktop-Browser-Tab nach Neuladen mindestens 7 Minuten ohne Eingabe kein Schonerstart und kein Mond-Knopf; nach Rückkehr zu Home Flex und Neuladen Mond-Knopf wieder sichtbar, automatischer Start nach ungefähr 5 Minuten mit Ring, Seidenlinien und Uhr. **Kumuliert: Tablet 6/6 + Desktop 6/6 + Smartphone/Dashboard 3/3 + Reduced Motion 3/3 + Dashboard-Inaktivität 3/3 = 21/21 nutzerbestätigte manuelle Sichttests.**
- [ ] **Noch offene separate Browser- und Funktionsprüfungen:** Dashboard-Wechsel ohne vollständiges Neuladen, andere Schoner-Startzeiten, verborgene Tabs und weitere Browser-/Gerätekombinationen; exakter CSS-Pixel-Grenzfall der Smartphone-Sperre (< 600 px); Beat-Pulse mit echten Taktdaten; übrige Tastatur-/Touch-Bedienwege; Reduced Motion mit systemweiter Betriebssystem-Einstellung, anderen Browsern oder Umschaltung ohne Neuladen. Die bisherigen Sichttests ersetzen diese Sonderfälle nicht.

- [x] **PR #24** (https://github.com/fab242/HomeAssistant/pull/24) geprüft, separat freigegeben und gemergt. HA-Einspielung separat freigegeben, durchgeführt und technisch verifiziert. **Tablet-Abnahme 6/6 laut Nutzer bestanden**; keine CI-Läufe oder instrumentierten Leistungsdaten als bestanden behauptet.

## UniFi WAN3 – Speedtest (27.11.2026)
- [ ] Kachel „Internet“ in Home Flex einmal im Browser antippen und den Testablauf prüfen (verbraucht einige hundert MB 5G-Volumen).
- [ ] Automationen oder Dashboards prüfen, die noch auf `sensor.zentrale_unifi_wan3_speedtest_*` verweisen (Umbenennung 27.11.2026).
