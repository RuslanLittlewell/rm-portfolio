import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { loadEnv } from "vite";

const { CMS_URL = "http://localhost:3000" } = loadEnv(process.env.NODE_ENV ?? "", process.cwd(), "");
const cms = new URL(CMS_URL);

export default defineConfig({
  site: "https://portfolio.littlewell-app.work",
  build: {
    assets: "assets",
  },
  image: {
    remotePatterns: [
      { protocol: cms.protocol.replace(":", ""), hostname: cms.hostname, port: cms.port, pathname: "/api/media/**" },
    ],
  },
  redirects: {
    "/scene": "/",
  },
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
