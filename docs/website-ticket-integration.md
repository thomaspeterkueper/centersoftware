# CES-TICKET-0001 – CAMALEO Website, Vertrieb und Ticket Core

**Stand:** 28.12.2026 · **Version:** 0.1.0 · **Status:** [NEXT], kein Live-Endpunkt. [Auftrag #18](https://github.com/thomaspeterkueper/centersoftware/issues/18) · [CES-SALES-0001 #16](https://github.com/thomaspeterkueper/centersoftware/issues/16).

Ergänzt das bestehende [Routing-Zielbild](./ticket-routing-model.md), das [Ticket-/Inventarmodell](./tickets-inventory-model.md), den [Activity Ledger](./activity-ledger-model.md) und die [Vertriebsintegration](./sales-partner-integration.md). Kein zweites Ticketsystem.

## Gemeinsame Kundenakte, getrennte Prozesse

```mermaid
flowchart TD
  W[CAMALEO Website] --> S[Support / Störung]
  W --> V[Beratung / Partneranfrage]
  S --> I[Geprüfter Support-Intake]
  I --> Q[CES Service-Desk-Eingangspool]
  V --> L[Lead in CES]
  L -->|Bei notwendiger Arbeit| T[Verknüpftes Ticket]
  Q --> T
  T --> A[Zuständiger Pool / Mitarbeiter]
  A --> R[Bearbeitung und Activity Ledger]
  K[Autorisierte Kundenakte] --- L
  K --- T
  R --> H[Freigegebener Kundenstatus / spätere Abrechnung]
```

- **Support:** Störungen, Serviceanfragen, technische Fragen, ggf. vertraglich vereinbarte Leistungen; auch Meldungen externer Dritter. Ein noch unbestätigter Absender ist nicht automatisch ein verifizierter Kunde.
- **Vertrieb:** Lead, Angebot, Partnervermittlung, Provision sind eigene Fachzustände. Tickets repräsentieren konkrete operative Arbeit (z. B. Erstgespräch, Test, Installation, Rückruf, Vorregistrierung). Keine automatische Ticketanlage bei bloßem Klick auf Placetel und keine automatische Änderung eines Vertrags oder einer Provision bei Schließen eines Tickets.
- **Gemeinsame Akte:** Bezüge zu kanonischen Personen, Unternehmen, Verträgen, Assets, Dokumenten und autorisierter Historie; stets innerhalb desselben Centers. Nur berechtigte Nutzer sehen die jeweils freigegebenen Ansichten. Ein Interessent kann temporär ein Snapshot bleiben.

## Relation und Workflow [NEXT]

Vorschlag für eine explizite Relation `app.lead_ticket`: center_id, lead_id, ticket_id, link_type, created_at, created_by_user_id. Zusammengesetzte FKs auf (center_id, id) der jeweils kanonischen Entitäten; eindeutiger Lead-/Ticket-Bezug pro Center und geprüfter Verknüpfungszweck. Kein frei polymorpher Schlüssel. Für wiederholte Workflows zusätzlich serverseitige idempotente Auftragskennung vorsehen; existierendes Ticket verknüpfen statt duplizieren. Transaktionale Erstellung von Ticket, Beziehung und fachlichem Event; getrennte Statusmaschinen.

Reporter, technische Erfassung und ggf. betroffene Person nach Routing-Zielbild getrennt halten. Für öffentlichen Intake technischer Ersteller als explizit definierter, eingeschränkter serverseitiger Integrationsakteur (Design/Freigabe offen); niemals fremden Login imitieren. Queue-Zuordnung serverseitig anhand konfigurierter Regeln, anfänglich Service-Desk-Eingangspool ohne Einzelzuweisung. Berechtigte Mitarbeitende prüfen Vertrags-/Kundenbezug, Priorität und Zuständigkeit; keine ungeprüfte SLA-Zusage.

Arbeitszeit nur für echte Bearbeitung über kanonische Activity; automatische Eingangsmeldungen oder Statuswechsel sind Events und keine Arbeitszeit. Eine Tätigkeit wird nicht gleichzeitig als Vertriebs- und Ticketarbeitszeit doppelt gezählt. Abrechnung erst nach separater Freigabe und Vertragsprüfung.

## Phasen

1. **Interner Pilot:** Ticket Core, RBAC, Customer/People-Referenzen und Activity Ledger nach bestehendem Zielbild; manuelle Lead-Ticket-Verknüpfung in CES, nur synthetische Testfälle. Cross-Center-/Kundenisolation und Bootstrap-Review (#10/#11) vor Livebetrieb.
2. **Website-Eingang:** eigenständiger versionierter Support-Intake-Vertrag. Vertriebs-Kontext v1 bleibt unverändert. Streng validierter minimaler POST, feste serverseitige Center-/Queue-Zuordnung, keine Browser-IDs als Autorisierung, abgesicherter Integrationsdienst statt direktem DB-Zugriff. Min. Kontakt + Beschreibung, keine Zugangsdaten/Anhänge im MVP; klare Warnung vor Eingabe von Passwörtern. Rate-Limits, Replay-/Spam-Schutz, idempotente Anlage, bestätigte Zustellung nach erfolgreicher Persistierung, keine Erfolgsmeldung bei Ausfall. Keine PII in technischen Logs/URLs; abgestimmte Aufbewahrung und Datenschutzfreigabe. Statuslink nicht öffentlich erratbar; Ticketnummer allein ist kein Authentifizierungsnachweis.
3. **Kundenportal:** authentifizierter Bereich mit verifiziertem Kunden-/Ticketbezug; serverseitig getrennte Lesesicht, Ticketstatus, ausdrücklich kundenfreigegebene Antworten, später geprüfte Anhänge über Dokumentmodell. Interne Kommentare, Mitarbeiterdaten, andere Kunden, Vertriebsprovisionen und nicht freigegebene Dokumente bleiben ausgeschlossen. Kundenbezogene Autorisierungsregel und Tests zusätzlich zur Center-Mitgliedschaft nötig; kein pauschal gewährter interner CES-Zugang.
4. **Service-Betrieb:** bestätigte Betriebszeiten/Supportkanäle, Wartungsverträge/SLA, Wiedervorlagen, E-Mail-Benachrichtigungen und ggf. Abrechnung. Keine ungeprüfte Herstellerweiterleitung, kein automatisches Herstellerportal-Login. Partnerfälle können intern einem Ticket zugeordnet werden, bestätigter Partnerprozess bleibt separat.

## Abnahme vor Anschluss

Synthetische Tests: unbestätigter Absender; Triage ohne bestehende Kundenzuordnung; Doppelübermittlung/Retry; falsche Center- oder Queue-Vorgabe; Lead und Ticket in unterschiedlichen Centers; Nutzer ohne Ticket- bzw. Vertriebsrecht; Kunde A vs. B im gleichen Center; interne vs. externe Kommentare; fehlerhafte Anlage/Benachrichtigung; keine doppelte Activity, keine Provisionsänderung durch Ticketstatus. Dokumentation der verantwortlichen Rollen, Rechts-/Datenschutzprüfung und manueller Freigabeschritt vor Veröffentlichung; keine aktiven Endpunkte, Formulare oder Produktionsmigration in dieser Konzeptversion.
