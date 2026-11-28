import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));

export default {
  async redirects() {
    return [
      { source: "/enquire", destination: "/support", permanent: true },
      { source: "/services", destination: "/pricing", permanent: true },
    ];
  },
  outputFileTracingRoot: root,
  turbopack: { root },
};
