#!/usr/bin/env node

import fs from "fs";
import path from "path";
import minimist from "minimist";
import { generateTree } from "../src/generateTree.js";

const args = minimist(process.argv.slice(2));

const rootDir = process.cwd();
const outputFile = args.output || args.o || "structure-dump.txt";
const manualIgnore = args.ignore ? args.ignore.split(",") : [];
const useGitignore = args.gitignore ?? true;
const includeInternals = args["include-internals"] || false;

// If internals are NOT included, ignore output file automatically
const effectiveIgnore = includeInternals
    ? manualIgnore
    : [...manualIgnore, outputFile];

const tree = generateTree(rootDir, {
    manualIgnore: effectiveIgnore,
    useGitignore,
    includeInternals,
});

fs.writeFileSync(path.join(rootDir, outputFile), tree);

console.log(`File Structure saved to ${outputFile}`);