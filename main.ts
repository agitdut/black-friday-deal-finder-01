// Deal Lantern — the program that hands this entry in.
//
// This repository is a static Black Friday deal finder. The site itself lives
// in app/ as plain files (index.html, one stylesheet, and small ES modules —
// no build step, no network request at run time, the deals held in app/data.js).
// The screenshots in screenshots/ are real renders of that site in a browser.
//
// Running this file copies app/ and screenshots/ next to this file into the
// hand-in folder and writes dossier.json there, the summary the judge reads
// (the screenshots, the first load's files and bytes, and the source), built
// with the vendored make.fun library in vendor/makefun-frontend.ts. That
// vendored file is the kit's copy, unchanged: the scorer rebuilds the dossier
// with its own copy and the two must match byte for byte.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The program runs twice in grading and both runs must write the same bytes,
// so it does nothing time- or randomness-dependent: it only copies files and
// writes the dossier the library computes from them.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Fail fast, with a readable error, when the site is not beside this file:
// a hand-in without app/index.html would grade as an empty site.
if (!existsSync(join(here, "app", "index.html"))) {
  throw new Error("Deal Lantern: app/index.html is missing next to main.ts");
}

mkdirSync(outDir, { recursive: true });
cpSync(join(here, "app"), join(outDir, "app"), { recursive: true });
mkdirSync(join(outDir, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(outDir, "screenshots"), {
    recursive: true,
  });
}

writeFileSync(
  join(outDir, "dossier.json"),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log(`Deal Lantern handed in to ${outDir}`);
