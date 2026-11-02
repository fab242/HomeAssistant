# Home Flex – Baseline v1

**Stand:** 26.10.2026 · **Home Assistant:** Dashboard `dashboard-home-flex` (Storage-Modus) · **15 Ansichten**

Diese Dateien bilden den zum Stichtag über die Home-Assistant-API eingelesenen Stand des Dashboards **Home Flex** ab. Sie sind die unveränderte Ausgangsbasis für zukünftige Designarbeiten. Es wurde **nichts in der laufenden HA-Instanz geändert**. GitHub und Home Assistant synchronisieren sich nicht automatisch.

## Dateien

| Pfad | Zweck |
| --- | --- |
| `dashboard.json` | Vollständiger Lovelace-Konfigurations-Export aller 15 Ansichten, **maßgebliche Dashboard-Baseline** |
| `resources/inline/` | Fünf bislang nicht versionierte Inline-JavaScript-Module: Lyrics, Temperatur-Slider, Einkauf, System-Button, Preis-Karte |
| `dialogs/home-flex-neumorphic-dialogs.js` | Bereits zuvor versioniertes sechstes Inline-Modul; beim Export exakt mit Home Assistant verglichen |
| `resources/local/` | JavaScript-Dateien aus `www/` für die Geräteumleitung und animierten Hintergrund |
| `resources/manifest.json` | Ansichten, benutzte Custom-Kartentypen, registrierte Inline-/lokale Quellen sowie Metadaten aller 102 instanzweit eingetragenen Ressourcen |

## Benutzung für Designänderungen

1. Die bestehende `dashboard.json` vor Änderungen als Ausgangsbasis lesen; keinen automatisch generierten Ersatz verwenden.
2. Änderungen an Karten, Ansichten oder CSS isoliert planen, mit Diff prüfen und anschließend in Home Assistant separat freigeben und einspielen.
3. Inline-Module als **Quelltext** in Git weiterentwickeln. Eine geänderte GitHub-Datei aktualisiert die Live-Ressource in Home Assistant **nicht**.
4. Nach einer bewussten HA-Aktualisierung Dashboard-Konfiguration und betroffene Ressource erneut exportieren und vergleichen.
5. `main` bleibt unverändert, bis ein Pull Request ausdrücklich gemergt wird.

## Grenzen und Abhängigkeiten

- Die Ressourcenliste im Manifest ist **instanzweit**; nicht jede Ressource wird in Home Flex eingesetzt. Die 28 Custom-Kartentypen im Dashboard sind gesondert verzeichnet.
- HACS-/Drittanbieter-Dateien, Integrationscode, Bilder aus `/api/image/` und andere von Home Assistant bereitgestellte Laufzeitdaten werden **nicht** dupliziert. Ihre Verfügbarkeit wird beim Einspielen vorausgesetzt.
- Die lokale Dateizuordnung lautet z. B. `resources/local/home-flex-ring.js` → `config/www/home-flex-ring.js`; die Registrierung erfolgt separat in der Instanz.
- Es sind **keine Zugangsdaten** vorgesehen. Vor jedem künftigen Commit auf Tokens, Passwörter und personenbezogene Informationen prüfen.
- Eine echte optische Prüfung der Desktop-, iPad- und iPhone-Darstellung steht noch aus. Das Dashboard wurde nicht in Home Assistant zurückgeschrieben.
- Die Unterseite `system` ist in dieser Baseline leer; das System-Popup wird über ein separates JavaScript-Modul erzeugt.

## Wiederherstellung

Dieser Export ist ein **Quellstand**, kein vollständiges Home-Assistant-Backup. Für eine Wiederherstellung müssen die Lovelace-Konfiguration über die Home-Assistant-Oberfläche bzw. deren API, die Custom-Ressourcen sowie Drittanbieter-Abhängigkeiten separat eingerichtet werden. Die internen `.storage`-Dateien niemals direkt überschreiben.

## Bildschirmschoner (GitHub-Quellstand; HA-Live-Stand separat)

`resources/local/home-flex-screensaver.js` (Quellversion v1.3.0) benötigt `home-flex-ring.js` ab v1.5.1. **HA-Live-Stand nach gesonderter Freigabe am 01.11.2026:** `www/home-flex-screensaver.js` wurde mit der unveränderten GitHub-Quellversion v1.3.0 aus Merge-Commit `4cf8111` aktualisiert; die bestehende Lovelace-Ressource lautet `/local/home-flex-screensaver.js?v=1.3.0`. Der frühere Stand v1.2.3 wurde als `www/home-flex-screensaver.v1.2.3.pre-v1.3.0.bak.js` gesichert. Ring v1.5.1 und dessen Ressource blieben unverändert. GitHub und Home Assistant synchronisieren sich **nicht** automatisch. Einstellung pro Gerät über den Mond-Knopf links neben dem System-Knopf (0 = aus, Standard 10 Min.); auf Handys (kürzere Bildschirmseite < 600 px) inaktiv.

**v1.1.0 (Abdunkeln):** nach 2 Minuten Schoner dunkelt eine schwarze Überlagerung ab (Standard 35 %, wählbar Aus/60 %/35 %, pro Gerät im selben Einstellfeld). Seit 29.10.2026 gemergt und in HA eingespielt (aktueller Stand siehe `STATUS.md`).


**v1.2.4 (Folgeänderung auf Basis von PR #21):** Der Einstellmodus wird mit „Fertig“ **oder** erneutem Klick auf den Mond-Knopf beendet; in beiden Fällen schließt sich das Feld, der Bildschirmschoner läuft weiter und die normale Aufwecksteuerung wird wieder aktiv. Klick außerhalb beendet den Schoner weiterhin. Historischer Quellstand: v1.2.4 wurde über den bestätigten PR #23 nach `main` übernommen; die damals geplante HA-Ressourcen-URL war `/local/home-flex-screensaver.js?v=1.2.4`. Ob diese Version jemals live eingespielt wurde, ist hier nicht bestätigt. Eine spätere Einspielung richtet sich nach der dann freigegebenen Quellversion; kein Ring-Update nötig.


**v1.3.0 – Ambient-Seidenlinien und Uhr (GitHub und HA-Live nach separater Freigabe):** Ausschließlich bei aktivem Bildschirmschoner mit vorhandenem Ring v1.5.1 erscheint eine separate, transparente Canvas-Ebene mit vier offenen, fein verdrillten Seidenbögen (je 30 Linien, periodische und ruckfrei fortlaufende Bewegung). Eine kleine, lokale Uhrzeit im Format `HH:mm` sitzt in der Ringmitte. Während Spotify Flex spielt, bleiben beide Zusätze ausgeblendet; nach Pause/Stopp erscheinen sie nach der bisherigen dreisekündigen Musik-Ausblendphase wieder. Der Originalring wird nicht verändert (Blob `4266fe7edea095c89509f415e1830a85a7ef5d67` – siehe STATUS für verifizierten SHA). Die bestehenden Takt-, Musik-, Tuning-, Aufweck- und Abdunklungsfunktionen bleiben erhalten. Bei fehlendem Ring bleibt der bisherige flächige Fallback. Die Erweiterung benötigt keine weitere Lovelace-Ressource; die bestehende Screensaver-Ressourcen-URL wurde nach eigener HA-Freigabe auf `/local/home-flex-screensaver.js?v=1.3.0` aktualisiert. Die Ring-Ressource blieb unverändert.

**Tablet-Abnahme am 01.11.2026 (Nutzerbeobachtung):** 6/6 Prüfungen bestanden: korrekte Darstellung von Originalring, Seidenlinien und Uhr; 40 Sekunden nahtlose Animation; Spotify-Übergänge; Bedienung und Aufwecken; Abdunklung nach ungefähr zwei Minuten; zehn Minuten stabiler Betrieb und drei erfolgreiche Start-/Aufweckzyklen ohne auffällige Ruckler oder Erwärmung. Die Desktop- und die spätere Smartphone-/Dashboard-Sichtabnahme sind unten separat dokumentiert. Ungeprüfte mobile Grenzfälle und Hintergrundaktivität auf fremden Dashboards sowie `prefers-reduced-motion`, Beat-Pulse mit echten Daten, weitere Eingabewege und instrumentierte Performanceprüfungen bleiben offen.

**Desktop-Abnahme am 02.11.2026 (Nutzerbeobachtung):** 6/6 Testschritte bestanden: Mond-Knopf korrekt positioniert, Zeit-/Abdunklungsoptionen sichtbar; „Jetzt starten“, Originalring, Seidenlinien und Uhr mindestens 40 Sekunden ohne Sprung/Flackern; Maus- und Klick-Aufwecken ohne Kachelaktion sowie „Takt einstellen“, „Fertig“ und zweiter Mond-Klick funktionieren; Spotify-Wiedergabe blendet Seidenlinien/Uhr aus und zeigt die Musikanzeige, bei Pause Rückkehr nach ungefähr 3 Sekunden; gleichmäßige Abdunklung nach ungefähr 2 Minuten; zehn Minuten stabil und drei Start-/Aufweckzyklen erfolgreich. **Zwischenstand nach Desktop-Abnahme: Tablet 6/6 + Desktop 6/6 = 12/12 nutzerbestätigte Sichttestschritte.** Browser-/Betriebssystemangaben sowie technische Leistungsmessungen liegen nicht vor.

**Smartphone- und Dashboard-Abnahme am 02.11.2026 (Nutzerbeobachtung):** 3/3 manuelle Schritte bestanden: (1) auf einem echten Smartphone nach vollständigem Neuladen von Home Flex weder Mond-Knopf noch Bildschirmschoner-Einstellfeld, System-Knopf und Dashboard normal; (2) auf dem Smartphone nach mindestens elf Minuten mit aktivem Bildschirm und Home Flex im Vordergrund kein automatischer Bildschirmschonerstart; (3) auf einem anderen Home-Assistant-Dashboard nach Neuladen kein Home-Flex-Mond-Knopf/Einstellfeld, normales Dashboard, nach Rückkehr zu Home Flex Mond-Knopf wieder vorhanden. **Gesamt: Tablet 6/6 + Desktop 6/6 + Smartphone/Dashboard 3/3 = 15/15 nutzerbestätigte manuelle Sichttests.** Nicht damit geprüft: automatischer Nichtstart auf fremden Dashboards nach längerer Inaktivität, exakte Bildschirmbreite/Grenzwert 600 CSS-Pixel, `prefers-reduced-motion`, Beat-Pulse, weitere Tastatur-/Touch-Eingaben oder technische Performancewerte.

**Reduced-Motion-Abnahme am 02.11.2026 (Nutzerbeobachtung):** 3/3 manuelle Browser-Sichttests bestanden. In den Browser-Entwicklertools die CSS-Medienfunktion `prefers-reduced-motion: reduce` emuliert, nach Neuladen ergab `matchMedia('(prefers-reduced-motion: reduce)').matches` den Wert `true`. Beim gestarteten Bildschirmschoner waren die Seidenlinien 40 Sekunden vollständig statisch und die Uhr sichtbar; die Originalring-Animation war nicht Gegenstand dieser Prüfung. Nach `no-preference` und erneutem vollständigem Neuladen bewegten sich die Seidenlinien wieder 40 Sekunden flüssig ohne Sprünge/Flackern; Uhr und Originalring funktionierten normal. **Gesamt: Tablet 6/6 + Desktop 6/6 + Smartphone/Dashboard 3/3 + Reduced Motion 3/3 = 18/18 nutzerbestätigte manuelle Sichttests.** Nur die DevTools-Emulation mit Neuladen wurde geprüft, nicht systemweite Betriebssystem-Einstellungen, weitere Browser oder Umschaltung ohne Neuladen. Weiter offen bleiben automatischer Nichtstart auf fremden Dashboards nach Inaktivität, Mobile-CSS-Pixel-Grenzfall, Beat-Pulse mit echten Taktdaten, zusätzliche Tastatur-/Touch-Bedienwege und instrumentierte Leistungsdaten.

**Dashboard-Inaktivitäts-Abnahme am 02.11.2026 (Nutzerbeobachtung):** 3/3 manuelle Sichttests bestanden: (1) Automatische Startzeit am Desktop 5 Minuten, unverändert; (2) anderes HA-Dashboard im selben Browser-Tab nach vollständigem Neuladen mindestens 7 Minuten im Vordergrund ohne Eingaben, kein Home-Flex-Schonerstart, kein Mond-Knopf und normales Dashboard; (3) nach Rückkehr zu Home Flex und vollständigem Neuladen Mond-Knopf sichtbar und automatischer Schonerstart nach ungefähr 5 Minuten mit Ring, Seidenlinien und Uhr. **Gesamt: Tablet 6/6 + Desktop 6/6 + Smartphone/Dashboard 3/3 + Reduced Motion 3/3 + Dashboard-Inaktivität 3/3 = 21/21 nutzerbestätigte manuelle Sichttests.** Offen: Wechsel ohne Neuladen, andere Startzeiten, Hintergrund-Tabs, weitere Browser/Geräte, Smartphone-Grenzwerte, Beat-Pulse mit echten Taktdaten, Tastatur-/Touch-Wege und instrumentierte Performance. Historische Zwischenstände bleiben erhalten.
