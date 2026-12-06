import { chmodSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const upstreamCf = resolve(projectRoot, "node_modules", "cf", "bin", "cf");

if (!existsSync(upstreamCf)) {
  throw new Error(
    "The cf CLI is missing; install project dependencies before setting up its wrapper.",
  );
}

const binDirectory = resolve(projectRoot, "node_modules", ".bin");
mkdirSync(binDirectory, { recursive: true });

const wrappers = [
  resolve(binDirectory, "cf"),
  resolve(binDirectory, "cf.cmd"),
  resolve(binDirectory, "cf.ps1"),
];

for (const wrapper of wrappers) {
  rmSync(wrapper, { force: true });
}

const posixWrapper = resolve(binDirectory, "cf");
writeFileSync(
  posixWrapper,
  '#!/bin/sh\nexec node "$(dirname "$0")/../../scripts/cf-wrapper.mjs" "$@"\n',
  { mode: 0o755 },
);
chmodSync(posixWrapper, 0o755);

writeFileSync(
  resolve(binDirectory, "cf.cmd"),
  '@ECHO OFF\r\nnode "%~dp0\\..\\..\\scripts\\cf-wrapper.mjs" %*\r\n',
);
writeFileSync(
  resolve(binDirectory, "cf.ps1"),
  "& node (Join-Path $PSScriptRoot '..\\..\\scripts\\cf-wrapper.mjs') @args\r\nexit $LASTEXITCODE\r\n",
);
