import { defineConfig } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";
import { imagesOptimizer } from "@vinext/cloudflare/images/images-optimizer";

const optimizer = imagesOptimizer();

export default defineConfig({
  plugins: [
    vinext({
      images: {
        optimizer: {
          adapter: optimizer.adapter,
          ...(optimizer.options === undefined ? {} : { options: optimizer.options }),
        },
      },
    }),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
});
