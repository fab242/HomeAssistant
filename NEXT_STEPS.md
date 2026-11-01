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
- [ ] Den neuen v1.2.4-Übernahme-PR aus `port/home-flex-screensaver-v1.2.4-main` gegen `main` unabhängig prüfen und nur nach separater ausdrücklicher Freigabe mergen. PR #21 ist bereits in `main` gemergt; PR #22 wurde ausschließlich in `fix/home-flex-takt-fertig` gemergt. Ein Merge in diesen Zwischenbranch aktualisiert `main` nicht.
- [ ] Nach gesonderter HA-Live-Freigabe ausschließlich `www/home-flex-screensaver.js` auf v1.2.4 aktualisieren und die Lovelace-Ressource auf `/local/home-flex-screensaver.js?v=1.2.4` anheben; `home-flex-ring.js` v1.5.1 unverändert lassen. Danach Dashboard vollständig neu laden und Versions-/Dateiinhalt vergleichen.
- [ ] Echte Browserprüfung auf Tablet und Desktop: „Takt einstellen“, Änderungen der Taktlage, „Fertig“, zweiter Mond-Klick, Klick außerhalb, Mausbewegung und Touch nach beiden Abschlusswegen, normaler „Jetzt starten“-Ablauf sowie Mobile-Sperre; weiterhin Ring-/Musik-/Abdunkel-Funktion prüfen.

## Home Flex – separate Seidenlinien und Uhr v1.3.0 (01.11.2026)
- [ ] Arbeitsbranch `feature/home-flex-ambient-silk-clock-v1.3.0`: ausschließlich Screensaver-JS, `home-flex/README.md`, `STATUS.md`, `NEXT_STEPS.md`; PR gegen `main` prüfen. Kein Merge ohne gesonderte ausdrückliche Freigabe.
- [ ] Originalring v1.5.1 im PR erneut auf bytegenaue Unverändertheit prüfen (Blob-SHA `4266fe7edea095c89509f415e1830a85a7ef5d67`). Animation/Schoner-Lifecycle, geringe Tablet-CPU-Last, Pausen-/Wiedergabeübergänge, lokale Uhrzeit und nahtlose laufende Linien visuell prüfen.
- [ ] Gegebenenfalls nach separatem Merge und **eigener HA-Live-Freigabe** ausschließlich `www/home-flex-screensaver.js` auf v1.3.0 aktualisieren, Lovelace-Ressource mit `?v=1.3.0` laden und Browser vollständig neu laden; Ringdatei nicht verändern.
- [ ] Echte Browserabnahme auf Desktop/Tablet: keine Zusatzlinien/Uhr beim Spielen, sanfter Wechsel bei Pause/Stop mit 3-s-Frist, bestehende Spotify-Musikkarte, Beat-Pulse, Mond-/„Fertig“-Bedienung, Aufwecken und Abdunklung; `prefers-reduced-motion` sowie Ausblendung außerhalb des Home-Flex-Dashboards kontrollieren.

- [ ] **PR #24** (https://github.com/fab242/HomeAssistant/pull/24) unabhängig prüfen; Merge nach `main` ausschließlich nach separater ausdrücklicher Freigabe. Danach eigene HA-Freigabe erforderlich.
