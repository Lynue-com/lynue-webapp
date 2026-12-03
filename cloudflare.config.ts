import { bindings, defineConfig, defineWorker } from "cf/config";

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;

export default defineConfig({
  ...(accountId ? { accountId } : {}),
  worker: defineWorker({
    name: "lynue-webapp",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-03",
    compatibilityFlags: ["nodejs_compat"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),
    },
  }),
});
