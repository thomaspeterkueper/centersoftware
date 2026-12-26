import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  async redirects() {
    // Zentrale Rechtstexte (kueper-knowledge-graph/registry/legal), veröffentlicht auf kueper.com; keine eigene Kopie.
    return ["impressum", "datenschutz", "nutzungsbedingungen"].map((seite) => ({
      source: `/${seite}`,
      destination: `https://www.kueper.com/${seite}`,
      permanent: false,
    }));
  },
};

export default nextConfig;
