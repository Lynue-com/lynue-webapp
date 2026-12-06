import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const [command, ...args] = process.argv.slice(2);
const cfBin = resolve(projectRoot, "node_modules", "cf", "bin", "cf");
const wranglerBin = resolve(projectRoot, "node_modules", "wrangler", "bin", "wrangler.js");

if (command !== "deploy") {
  run(cfBin, process.argv.slice(2));
} else if (!args.includes("--prebuilt")) {
  throw new Error("The repository cf wrapper only supports prebuilt deploys.");
} else {
  const unsupportedArgs = args.filter((arg) => arg !== "--prebuilt" && arg !== "--dry-run");
  if (unsupportedArgs.length > 0) {
    throw new Error(`Unsupported cf deploy options: ${unsupportedArgs.join(" ")}`);
  }

  process.stderr.write("Deploying the existing Cloudflare Build Output with Wrangler.\n");
  run(wranglerBin, [
    "deploy",
    "--config",
    resolve(projectRoot, "wrangler.jsonc"),
    ...args.filter((arg) => arg === "--dry-run"),
  ]);
}

function run(bin, args) {
  const result = spawnSync(process.execPath, [bin, ...args], {
    cwd: process.cwd(),
    env: process.env,
    stdio: "inherit",
  });

  if (result.error) {
    throw result.error;
  }

  process.exitCode = result.status ?? 1;
}
