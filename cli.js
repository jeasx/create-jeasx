#!/usr/bin/env node

import { downloadTemplate } from "giget";
import fs from "node:fs";
import path from "node:path";
import { parseArgs, styleText } from "node:util";

const HELP = `Usage: create-jeasx [options] [name]

Bootstrap a new Jeasx project from the quickstart template with a single command.

Arguments:
  name           target directory (default: "jeasx-quickstart")

Options:
  --with-docker  install with Docker support
  --with-vercel  install with Vercel support
  -f, --force    force installation, overwrite target directory
  -h, --help     display help for command`;

let args;
try {
  args = parseArgs({
    allowPositionals: true,
    options: {
      "with-vercel": { type: "boolean" },
      "with-docker": { type: "boolean" },
      force: { type: "boolean", short: "f" },
      help: { type: "boolean", short: "h" },
    },
  });
} catch (e) {
  console.error(`❌ ${e.message}\n\n${HELP}`);
  process.exit(1);
}

const { values, positionals } = args;
if (values.help) {
  console.info(HELP);
  process.exit(0);
}

if (positionals.length > 1) {
  console.error(`❌ Too many arguments: at most 1, got ${positionals.length}.\n\n${HELP}`);
  process.exit(1);
}

const name = positionals[0] ?? "jeasx-quickstart";
const { force, "with-vercel": withVercel, "with-docker": withDocker } = values;

try {
  const { source, dir } = await downloadTemplate("github:jeasx/quickstart", {
    install: true,
    force: force,
    dir: name,
  });

  const resourcesToRemove = [];
  if (!withDocker) {
    resourcesToRemove.push("Dockerfile", ".dockerignore");
  }
  if (!withVercel) {
    resourcesToRemove.push("api", "vercel.json");
  }
  resourcesToRemove.forEach((pathname) =>
    fs.rmSync(path.join(dir, pathname), { recursive: true, force: true }),
  );

  const target = path.relative(process.cwd(), dir);
  const start = target
    ? `cd ${/\s/.test(target) ? `"${target}"` : target} && npm run dev`
    : "npm run dev";

  console.info(
    `\n✅ Extracted ${styleText("magenta", source)} into ${styleText("magenta", target || ".")}.`,
    `\n⭐ Start development: ${styleText("yellow", start)}`,
  );
} catch (e) {
  console.error(`❌ ${e}`);
  process.exit(1);
}
