// generateTree.js
import fs from "fs";
import path from "path";
import ignore from "ignore";

const DEFAULT_IGNORES = ["node_modules", ".git", ".structuredumpignore"];

export function generateTree(rootDir, options = {}) {
    const {
        manualIgnore = [],
        useGitignore = false,
        includeInternals = false,
        showAll = false
    } = options;

    const ig = ignore();

    // Apply defaults only if internals are NOT requested
    if (!includeInternals) {
        ig.add(DEFAULT_IGNORES);
    }

    // .structuredumpignore
    if (!showAll) {
        const customIgnorePath = path.join(rootDir, ".structuredumpignore");
        if (fs.existsSync(customIgnorePath)) {
            const content = fs.readFileSync(customIgnorePath, "utf-8");
            ig.add(content);
        }
    }

    // Load .gitignore
    if (useGitignore) {
        const gitignorePath = path.join(rootDir, ".gitignore");
        if (fs.existsSync(gitignorePath)) {
            const gitignoreContent = fs.readFileSync(gitignorePath, "utf-8");
            ig.add(gitignoreContent);
        }
    }

    // Manual CLI ignores (highest priority)
    if (manualIgnore.length > 0) {
        ig.add(manualIgnore);
    }

    function walk(dir, prefix = "") {
        let entries = fs.readdirSync(dir, { withFileTypes: true });

        entries = entries
            .filter((entry) => {
                const fullPath = path.join(dir, entry.name);
                const relativePath = path.relative(rootDir, fullPath);
                return !ig.ignores(relativePath);
            })
            .sort((a, b) => a.name.localeCompare(b.name));

        let output = "";

        entries.forEach((entry, index) => {
            const fullPath = path.join(dir, entry.name);
            const isLast = index === entries.length - 1;
            const pointer = isLast ? "└── " : "├── ";

            output += `${prefix}${pointer}${entry.name}\n`;

            if (entry.isDirectory()) {
                const newPrefix = prefix + (isLast ? "    " : "│   ");
                output += walk(fullPath, newPrefix);
            }
        });

        return output;
    }

    return walk(rootDir);
}