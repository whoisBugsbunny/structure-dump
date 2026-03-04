#!/usr/bin/env node

import fs from "fs";
import path from "path";
import minimist from "minimist";
import { generateTree } from "../src/generateTree.js";

const args = minimist(process.argv.slice(2), {
    boolean: ["gitignore", "include-internals", "all", "help"],
    string: ["output", "ignore"],
    alias: {
        o: "output",
        i: "ignore",
        a: "all",
        h: "help"
    },
    default: {
        gitignore: true,
        "include-internals": false,
        all: false,
        output: "structure-dump.txt"
    }
});

if (args.help) {
    console.log(`
Structure Dump

Generate a readable file tree of your project.

Usage:
  structure-dump [options]

Options:
  -o, --output <file>          Output file (default: structure-dump.txt)
  -i, --ignore <pattern>       Ignore files or folders
  --include-internals          Include .git, node_modules, and output file
  --no-gitignore               Do not respect .gitignore
  -a, --all                    Show everything (disable all ignore rules)
  -h, --help                   Show this help message
`);
    process.exit(0);
}

const rootDir = process.cwd();

const showAll = args.all;

const outputFile = args.output;
let manualIgnore = [];
if (args.ignore) {
    if (Array.isArray(args.ignore)) {
        manualIgnore = args.ignore.flatMap(v => v.split(","));
    } else {
        manualIgnore = args.ignore.split(",");
    }
}

const useGitignore = showAll ? false : args.gitignore;
const includeInternals = showAll ? true : args["include-internals"];

// If internals are NOT included, ignore output file automatically
const effectiveIgnore = includeInternals
    ? manualIgnore
    : [...manualIgnore, outputFile];

const tree = generateTree(rootDir, {
    manualIgnore: effectiveIgnore,
    useGitignore,
    includeInternals,
    showAll
});

fs.writeFileSync(path.join(rootDir, outputFile), tree);

console.log(`File Structure saved to ${outputFile}`);