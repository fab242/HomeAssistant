# Projektentscheidungen – HomeAssistant

| Datum | Entscheidung | Begründung |
| --- | --- | --- |
| 2026-10-24 | Projektspezifische Fakten und Arbeitsstände werden im eigenen Repository dokumentiert | Keine konkurrierenden Kopien im zentralen KI-Verwaltungs-Repository |
| 2026-10-24 | Codeänderungen werden per Branch/Pull Request vorgeschlagen | Nachvollziehbare Prüfung vor Merge nach `main` |

| 2026-10-24 | Home-Flex-Kontextdialoge über ein separates, auf Home Flex beschränktes JavaScript-Modul stylen | Kein globaler Theme-Eingriff; bestehende Dashboard-Karten und Dialogfunktionen bleiben erhalten. Ressource getrennt rückbaubar. |
| 2026-10-26 | Home Flex als vollständigen, unveränderten API-Export (Baseline v1) auf separatem Branch mit Pull Request versionieren | Reproduzierbarer Ausgangspunkt für Designänderungen ohne Eingriff in die Live-Konfiguration oder in `main` |

Weitere Entscheidungen nur mit belastbarem Kontext, Datum und Begründung ergänzen.

| 2026-10-29 | Bildschirmschoner nutzt den vorhandenen Ring-Canvas (vollflächig) statt den Hintergrund nachzubauen; Einstellung pro Gerät per `localStorage`; Handy ausgeschlossen | Zeigt exakt den konfigurierten Hintergrund, keine zweite Animation; Wert pro Gerät gewünscht; Schoner nicht auf dem Handy gewünscht |

| 2026-10-29 | Abdunkeln als eigene schwarze Überlagerung im Schoner statt Änderung am Ring; Standard 35 % nach 2 Minuten | Ring bleibt unverändert (v1.4.0 live); Schutz vor Einbrennen bei Wandtablets; pro Gerät abschaltbar |
