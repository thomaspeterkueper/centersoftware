import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Centersoftware",
  description: "Neue modulare Centersoftware auf PostgreSQL-Basis",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de">
      <body>
        {children}
        <footer style={{ padding: "24px 20px", textAlign: "center", fontSize: 13, color: "#657181" }}>
          <a href="/impressum">Impressum</a> · <a href="/datenschutz">Datenschutz</a> ·{" "}
          <a href="/nutzungsbedingungen">Nutzungsbedingungen</a>
        </footer>
      </body>
    </html>
  );
}
