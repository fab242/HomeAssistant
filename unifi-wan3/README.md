# UniFi WAN3 Traffic (`unifi_wan3`)

Eigene Home-Assistant-Integration für den WAN3-Tunnel einer UniFi Dream Machine (GRE-Schnittstelle, standardmäßig `gre1`).

## Was sie tut

- **Zähler (alle 2–60 s, Standard 5 s):** liest per SSH die Kernel-Zähler der Schnittstelle und berechnet Download/Upload in Mbit/s sowie Gesamt- und Monatsverbrauch in GB. Es gibt keine rückwirkenden Daten; nach einem Neustart oder einer Lücke wird der Monat als `partial_month` markiert.
- **Speedtest (ab 0.2.0):** Der Button „Speedtest“ startet **einen** Test mit Ubiquitis `ui-speed` auf der UDM, gebunden an die Schnittstelle (`ui-speed test --intf <if> -o json -i 60000`). Der Befehl ist fest, die Schnittstelle wird auf einfache Namen geprüft. Der Test dauert etwa 30 s und verbraucht je nach Anschluss einige hundert MB.
  - Der Button kehrt sofort zurück, der Test läuft im Hintergrund. Ein zweiter Druck während eines laufenden Tests tut nichts.
  - Ergebnis-Sensoren: Speedtest Download, Upload, Ping und letzter Lauf. Sie behalten den letzten guten Wert, auch über Neustarts. Bricht ein Test ab oder ist die Ausgabe unvollständig, bleibt der alte Wert stehen, `last_error` im Sensor „Speedtest letzter Lauf“ nennt den Fehlertyp.
  - Öffentliche IP und Provider aus der Testausgabe werden nicht gespeichert.
  - Der Testverkehr läuft über die überwachte Schnittstelle und zählt deshalb in die Zähler und den Monatsverbrauch mit.

## Einrichtung

1. Ordner `custom_components/unifi_wan3` nach `/config/custom_components/` kopieren und Home Assistant neu starten.
2. Einstellungen → Geräte & Dienste → Integration hinzufügen → „UniFi WAN3 Traffic“.
3. UDM-Adresse, SSH-Zugang (Passwort der UDM-Konsole), Schnittstelle und Intervall eintragen, den angezeigten SSH-Fingerabdruck bestätigen.

Zugangsdaten und der SSH-Host-Schlüssel stehen nur im Config-Eintrag der HA-Instanz, nie in diesem Repository.

## Entitäten

| Entität | Beschreibung |
| --- | --- |
| Download, Upload | aktuelle Rate (Mbit/s) |
| Download/Upload gesamt, diesen Monat, Monatsverbrauch | GB seit Einrichtung bzw. im Monat |
| Speedtest (Button) | startet einen Test |
| Speedtest Download, Upload, Ping, letzter Lauf | Ergebnis des letzten erfolgreichen Tests |

## Tests

```bash
cd unifi-wan3
python3 -m pytest -q
```

Die Tests prüfen die Auswertung der Speedtest-Ausgabe und die Schnittstellenprüfung ohne Home Assistant. Zähllogik, SSH-Verbindung und Entitäten sind nur in einer laufenden HA-Instanz prüfbar.
