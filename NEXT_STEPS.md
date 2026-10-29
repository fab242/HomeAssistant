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
