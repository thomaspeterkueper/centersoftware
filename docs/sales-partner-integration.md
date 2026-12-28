# CES-SALES-0001 – CAMALEO Website / Partnervermittlung

**Version:** 0.1.0 · **Stand:** 28.12.2026 · **Status:** Entwurf / isolierter Vertrag, keine Live-Anbindung. Auftrag: [#16](https://github.com/thomaspeterkueper/centersoftware/issues/16), Website [PR #7](https://github.com/thomaspeterkueper/camaleo/pull/7).

## Verantwortlichkeiten
- Website: öffentliche Informationen/Partnerlinks, Anfrageoption und später minimale freiwillige Eingaben. Kein direkter Zugriff auf CES oder Neon; kein Browser-Secret und keine Kundendaten in Links. Ein Partnerlink-Klick ist weder Lead noch Vertragsabschluss.
- CES: führende Stammdaten, Leads, Zuständigkeiten, Wiedervorlage, Partnerprogramm, Vermittlung, Nachweise und Provisionsabgleich. CAMALEO Intern kann später als autorisierte Arbeitsoberfläche dienen; keine zweite Kundendatenbank.
- Partnerportale: autoritative Meldungen über Registrierung, Vertrag und tatsächliche Auszahlung. Keine vorgetäuschte Erfolgsmeldung, kein Scraping oder Portal-Autologin.

## Ablauf
```mermaid
flowchart TD
  W[Website: Beratung oder Partnerangebot] --> C[Kundenkontakt / später geprüfter Intake]
  C --> L[CES: Lead prüfen und qualifizieren]
  L --> D{Partnervermittlung erforderlich?}
  D -->|Nein| B[Beratung / Angebot / Auftrag]
  D -->|Ja| P[Vorbereiten, Voraussetzungen prüfen]
  P --> H[Autorisierte Person: bestätigtes Partnerverfahren]
  H --> E[Partnernachweis und Referenz erfassen]
  E --> V[Vertrag bestätigt]
  V --> A[Provision separat abgleichen]
  A --> Z[Auszahlung oder Storno belegen]
```

Placetel: persönlicher freigegebener Provisionslink optional; direkter externer Abschluss kann unabhängig vom CES-Lead stattfinden. Nur anhand verifizierter Partnerabrechnung zuordnen; ungeklärte Zuordnung bleibt offen. Hornetsecurity: manuelle Vorregistrierung, bis öffentlicher Kundenlink oder zulässige API bestätigt ist; vor Datenweitergabe Zweck, Grundlage, Umfang und Information des Kunden prüfen. KI-Beratung: normaler Lead ohne erzwungenen Partner.

## Modell [NEXT, keine Migration]
Alle fachlichen Entitäten explizit mit center_id und center-gebundenen Beziehungen (zusammengesetzte FKs/Unique Keys), keine globalen Kontakte aus Login-Identitäten ableiten.
- lead: interne ID, Herkunftskontext, Referenz auf künftige People-/Organisationseinheit oder temporärer minimierter Interessentensnapshot, Zuständigkeit, Phase, Wiedervorlage; menschlich bestätigte Zusammenführung statt automatische Namens-/E-Mail-Fusion.
- partner_program: Anbieter, positives oder auslaufendes Programm, öffentliche Linkfreigabe, gültige Konditionen-Version und Nachweisreferenz. Zugangsdaten ausschließlich in Secrets-Verwaltung.
- partner_referral: Lead/Partnerprogramm, Phase, Verantwortlicher, bestätigte externe Referenz (pro Center/Programm eindeutig, wenn vorhanden), dokumentierte Freigabe und Nachweis.
- sales_event: fachliche append-only Historie (Actor/Quelle, Zeit, Anlass/Kommentar, Status vor/nach, gezielte redigierte Nachweisreferenz). Fachliche Änderungen transaktional mit Event, keine personenbezogenen Freitextdaten im Audit-Zwang; Korrekturereignis, Aufbewahrung/Löschung fachlich regeln. Kein Automatismus für menschliche Arbeitszeit. Tatsächliche Beratung über dieselbe kanonische Activity wie im Activity Ledger referenzieren.
- commission_record: getrennt vom Verkaufserfolg, Währung und Beträge als exakte Dezimalwerte, Betrag/Status/Zeitraum/Partnerabrechnung, Korrektur/Storno/Gegenbuchung. Fehlende Beträge bleiben unbekannt, nie 0. Keine automatische Faktura/Buchung; bestehendes Billing später referenzieren.

## Vertrag Version 1
`docs/contracts/camaleo-website-intake-v1.json` ist die erlaubte Kontextliste. Vier Felder: version, source, offer, intent (keine Person, keine Center-ID, keine Referrer-URL). Keine Formulare, Registrierung oder Berechtigungswirkung in Version 1. CES validiert den Kontext strikt; unbekannte Kombinationen/Versionen/zusätzliche Merkmale werden abgewiesen. Website hält eine geprüfte Spiegelkopie; Versionswechsel gemeinsam reviewen. Kontext ist nur eine Herkunftsangabe, kein Beweis für den tatsächlichen Ursprung oder wirtschaftlichen Erfolg.

## Sicherheits- und Aktivierungsgates
1. Erst interne Erfassungsoberfläche und serverseitige RBAC prüfen, Rechte sales.read/manage und getrennte commission.read/manage bzw. rollenbezogene Freigabe vorschlagen (keine automatische Rollenzuweisung). #10/#11 sowie Cross-Center-Tests vor produktivem Zugriff erledigen.
2. Neuer öffentlicher Intake nur nach Entwurf und Datenschutz-/Sicherheitsprüfung. Separater minimaler POST-Endpunkt, auf Server fest konfigurierter Center-Kontext, keine Wahl durch Browser. Validierung, Request-Limits, kontrollierter Anti-Spam-/Missbrauchsschutz, feste maximale Payload, Idempotenz mit serverseitig kontrollierter Quelle/Schlüssel, Replay-Tests, keine Kundendaten in technischen Logs. Keine öffentliche Lesefunktion und kein Zugriff auf den eigentlichen CES-Service.
3. Übermittlung an Partner nur über überprüften Prozess und mit Berechtigung, Zweck-/Rechtsgrundlagenprüfung, Datenminimierung, Nachweis; kein automatischer Versand. Keine echte Kundendaten in Tests.
4. Rechte, Aufbewahrung, Löschung, Hosting/AVV, Datenflüsse und Rechtstexte vor Aktivierung prüfen und freigeben. Provision nicht als garantiert oder realisiert ausweisen, bevor ein tatsächlicher Nachweis vorliegt.
5. Tests der Statuslogik im Offline-Prototyp sind keine Authentifizierungs-, Integrations- oder Datenbanktests.

## Verbindung zum Ticket Core (28.12.2026)
[CES-TICKET-0001](./website-ticket-integration.md) ([Auftrag #18](https://github.com/thomaspeterkueper/centersoftware/issues/18)) ergänzt die Vertriebsintegration. Beratungs- oder Partneranfragen bleiben Leads; erforderliche operative Arbeit wird über den kanonischen Ticket Core verknüpft. Website-Support nutzt später einen getrennten Intake zum Service-Desk-Pool; gemeinsame Kundenakte und Activity Ledger, keine doppelte Arbeitszeit oder automatische Vertrags-/Provisionsänderung. Keine Änderung des Kontextvertrags v1.

## Nächster Schritt
Autorisierte manuelle Erfassung im CES (zunächst synthetische Daten) und relationale Modell-/Migrationsreview. Danach Website-Intake, partnerbezogene Freigaben, Wiedervorlage und Provisionsdashboard. 
