import type { JobSummary } from "../lib/operations/job-summary";

/** Presentation-only, not mounted. Call only with an authorized server-side projection. */
export function OperationsSummary({ summary }: { summary: JobSummary | null }) {
  const number = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 });
  if (!summary) return <section className="principle"><h2>Rechenbetrieb</h2><p>Keine auswertbaren Betriebsdaten verfügbar.</p></section>;
  const values: [string, string][] = [
    ["Belegte Versuchs-Receipts", number.format(summary.receipts)],
    ["Erfolgreiche Versuche", number.format(summary.completed)],
    ["Fehlgeschlagene Versuche", number.format(summary.failed)],
    ["Blockierte Versuche", number.format(summary.blocked)],
    ["Fachlich abgenommen", number.format(summary.accepted)],
    ["Belegte Host-Auftragszeit", summary.hostJobSeconds === null ? "Unbekannt" : `${number.format(summary.hostJobSeconds / 3600)} h`],
  ];
  return <section className="principle" aria-label="Leistungsübersicht Rechenbetrieb">
    <h2>Rechenbetrieb</h2>
    <p>Zeitraum: <time dateTime={summary.from}>{summary.from}</time> bis <time dateTime={summary.to}>{summary.to}</time> (Ende exklusiv)</p>
    <div className="grid">{values.map(([label, value]) => <article className="card" key={label}><span>{label}</span><strong>{value}</strong></article>)}</div>
    <p>Auftragszeit ist keine CPU-Zeit. Messabdeckung, Leerlauf, Energie und externe Kosteneinsparung: unbekannt.</p>
  </section>;
}
