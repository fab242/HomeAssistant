# Neumorphe Home-Flex-Kontextdialoge

## Umfang
- Gesonderte ES-Modulressource `home-flex/dialogs/home-flex-neumorphic-dialogs.js` für die Standard-**More-Info**-Dialoge und Browser-Mod-Popups.
- Styling nur bei URL-Pfaden unter `/dashboard-home-flex/` sowie auf der Dashboard-Start-URL; außerhalb davon wird die Kennzeichnung der Komponenten wieder entfernt.
- Hellgraue Oberfläche `#e9edf1`, abgerundete Dialoge, weiche Schatten, kontrastierende Schrift und neumorphe Header-Buttons; Verlaufsdiagramme erhalten einen eingelassenen Hintergrund.
- Bestehende Lovelace-Karten, System-Button und die leere Unterseite `/dashboard-home-flex/system` werden nicht verändert.

## Installation und aktueller Stand
Das Skript wurde am 24.10.2026 als **Lovelace-Modulressource** direkt in der laufenden Home-Assistant-Instanz installiert (Version 1.0.1). Diese GitHub-Datei ist ein versionierter Quelltext und **nicht automatisch mit der laufenden HA-Ressource synchronisiert**. Änderungen müssen weiterhin gezielt in Home Assistant eingespielt werden.

Benötigt: Home Assistant 2026.10.2 (getestete Konfigurationsversion), Browser Mod für dessen Popups. Die JavaScript-Syntax und HA-Registrierung wurden geprüft, jedoch ist eine visuelle Browser-Abnahme wegen deaktivierter Dashboard-Screenshots noch offen.

## Sichtprüfung
1. Home Flex per Hard-Reload neu laden.
2. Eine Entität (z. B. CPU-Sensor) antippen: Oberfläche und Diagramm hell/neumorph, Bedienelemente benutzbar.
3. Ein Browser-Mod-Popup öffnen: Hintergrund, Titel und Schaltflächen überprüfen.
4. Außerhalb Home Flex prüfen, dass Standarddialoge unverändert bleiben.
5. Desktop und Smartphone testen; Scrollen, Schließen, Menüs und Verlauf dürfen nicht beeinträchtigt sein.

## Rückbau
In **Einstellungen → Dashboards → Ressourcen** die entsprechende zusätzliche Modulressource entfernen und das Frontend neu laden. Der zuvor bestehende System-Button und die Lovelace-Dashboard-Konfiguration bleiben erhalten.
