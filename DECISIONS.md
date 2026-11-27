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

| 2026-10-29 | Mond-Knopf per Schatten-DOM-Suche in die HA-Kopfleiste einsetzen, mit festem Rückfall neben dem System-Knopf | Nutzerwunsch „links neben dem +“; robuste Rückfallposition, falls die Kopfleiste sich ändert oder ausgeblendet ist |

## 29.10.2026 – Musik im Bildschirmschoner
- Quelle nur `media_player.spotify_flex_player` (keine weiteren Player); kein Verschieben der Karte gegen Einbrennen – Abdunkeln bleibt der Einbrennschutz.

| 2026-11-26 | Internet-Speedtest als eigene Funktion der `unifi_wan3`-Integration (Button plus Ergebnis-Sensoren) statt Wiederherstellung der alten SNMP-/UniFi-Speedtest-Entitäten | Die alten Entitäten waren tot; die Integration nutzt die vorhandene SSH-Verbindung zur UDM. Öffentliche IP und Provider werden nicht gespeichert. |
| 2026-11-27 | Ergebnis-Sensoren des Speedtests behalten den letzten guten Wert; Fehler werden über `last_error` sichtbar gemacht | Ein fehlgeschlagener Test soll die Kachel nicht leeren. |
