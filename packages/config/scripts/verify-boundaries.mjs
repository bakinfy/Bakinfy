import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..", "..", "..");

function readJson(filePath) {
  return JSON.parse(readFileSync(filePath, "utf8"));
}

function listWorkspaceManifests(groupDir) {
  const fullGroupDir = path.join(repoRoot, groupDir);
  if (!existsSync(fullGroupDir)) {
    return [];
  }
  return readdirSync(fullGroupDir)
    .filter((entry) => statSync(path.join(fullGroupDir, entry)).isDirectory())
    .sort()
    .map((entry) => {
      const dir = path.join(fullGroupDir, entry);
      const manifestPath = path.join(dir, "package.json");
      assert.ok(existsSync(manifestPath), `Missing package.json in ${groupDir}/${entry}`);
      return {
        folder: entry,
        group: groupDir,
        dir,
        pkg: readJson(manifestPath),
      };
    });
}

function collectSourceFiles(dir) {
  const results = [];
  if (!existsSync(dir)) {
    return results;
  }
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry === ".next" || entry === "dist" || entry === ".turbo") {
      continue;
    }
    const full = path.join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      results.push(...collectSourceFiles(full));
    } else if (/\.(ts|tsx|mts|js|mjs)$/.test(entry)) {
      results.push(full);
    }
  }
  return results;
}

function extractImports(sourceText) {
  const imports = [];
  const staticRegex =
    /(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?["']([^"']+)["']/g;
  const dynamicRegex = /import\(\s*["']([^"']+)["']\s*\)/g;
  for (const match of sourceText.matchAll(staticRegex)) {
    if (match[1]) imports.push(match[1]);
  }
  for (const match of sourceText.matchAll(dynamicRegex)) {
    if (match[1]) imports.push(match[1]);
  }
  return imports;
}

const apps = listWorkspaceManifests("apps");
const services = listWorkspaceManifests("services");
const packages = listWorkspaceManifests("packages");
const allUnits = [...apps, ...services, ...packages];

// 1. ADR-001 (amended 2026-11-27) canonical single-application invariant.
assert.deepEqual(
  apps.map((app) => app.folder),
  ["corporate"],
  "Only the founder-approved unified application (corporate [www.bakinfy.com]) may exist in apps/",
);

// 2. Build internal dependency graph and detect cycles (VAL-06).
const internalNames = new Set(allUnits.map((unit) => unit.pkg.name));
const graph = new Map();

for (const unit of allUnits) {
  const deps = {
    ...(unit.pkg.dependencies ?? {}),
    ...(unit.pkg.devDependencies ?? {}),
    ...(unit.pkg.peerDependencies ?? {}),
  };
  const internalDeps = Object.keys(deps).filter((dep) => internalNames.has(dep));
  graph.set(unit.pkg.name, internalDeps);
}

const visitState = new Map();
function detectCycle(node, stack) {
  const state = visitState.get(node) ?? 0;
  if (state === 1) {
    throw new Error(`Circular workspace dependency detected: ${[...stack, node].join(" -> ")}`);
  }
  if (state === 2) {
    return;
  }
  visitState.set(node, 1);
  for (const next of graph.get(node) ?? []) {
    detectCycle(next, [...stack, node]);
  }
  visitState.set(node, 2);
}

for (const node of graph.keys()) {
  detectCycle(node, []);
}

// 3. Validate manifest & source import boundaries (VAL-02, VAL-06, docs/29 §4).
const backendOnlySecretNames = [
  "SUPABASE_SERVICE_ROLE_KEY",
  "DATABASE_URL",
  "DIRECT_URL",
  "RAZORPAY_KEY_SECRET",
  "RAZORPAY_WEBHOOK_SECRET",
  "EDGE_ORIGIN_AUTH_SECRET",
];
const clientForbiddenSecretNames = [
  ...backendOnlySecretNames,
  "BFF_COMMERCE_SECRET",
  "BFF_ADMIN_SECRET",
  "AUTH_COMMERCE_SESSION_SECRET",
  "AUTH_ADMIN_SESSION_SECRET",
];

const unitRules = {
  "@bakinfy/corporate": {
    forbiddenDeps: [
      "@bakinfy/database",
      "@bakinfy/api",
      "@bakinfy/admin",
      "@bakinfy/locations",
    ],
  },
  "@bakinfy/locations": {
    forbiddenDeps: [
      "@bakinfy/database",
      "@bakinfy/auth",
      "@bakinfy/api",
      "@bakinfy/corporate",
      "@bakinfy/admin",
    ],
  },
  "@bakinfy/admin": {
    forbiddenDeps: [
      "@bakinfy/database",
      "@bakinfy/api",
      "@bakinfy/corporate",
      "@bakinfy/locations",
    ],
  },
  "@bakinfy/api": {
    forbiddenDeps: [
      "@bakinfy/ui",
      "@bakinfy/design-tokens",
      "@bakinfy/corporate",
      "@bakinfy/admin",
      "@bakinfy/locations",
    ],
  },
  "@bakinfy/backend": {
    forbiddenDeps: [
      "@bakinfy/ui",
      "@bakinfy/design-tokens",
      "@bakinfy/corporate",
      "@bakinfy/admin",
      "@bakinfy/locations",
    ],
  },
  "@bakinfy/ui": {
    forbiddenDeps: [
      "@bakinfy/database",
      "@bakinfy/auth",
      "@bakinfy/api-client",
      "@bakinfy/contracts",
      "@bakinfy/api",
    ],
  },
  "@bakinfy/design-tokens": {
    forbiddenDeps: ["@bakinfy/database", "@bakinfy/auth", "@bakinfy/api-client", "@bakinfy/ui"],
  },
  "@bakinfy/utilities": {
    forbiddenDeps: ["@bakinfy/database", "@bakinfy/auth", "@bakinfy/api-client", "@bakinfy/ui"],
  },
  "@bakinfy/validation": {
    forbiddenDeps: ["@bakinfy/database", "@bakinfy/auth", "@bakinfy/api-client", "@bakinfy/ui"],
  },
};

for (const unit of allUnits) {
  const rule = unitRules[unit.pkg.name];
  const deps = graph.get(unit.pkg.name) ?? [];

  if (rule) {
    for (const forbidden of rule.forbiddenDeps) {
      assert.equal(
        deps.includes(forbidden),
        false,
        `${unit.pkg.name} package.json must not depend on ${forbidden}`,
      );
    }
  }

  const files = collectSourceFiles(unit.dir);
  for (const file of files) {
    const content = readFileSync(file, "utf8");
    const imports = extractImports(content);
    const isClientComponent = /^\s*["']use client["']\s*;?/m.test(content);

    for (const specifier of imports) {
      if (rule) {
        for (const forbidden of rule.forbiddenDeps) {
          assert.equal(
            specifier === forbidden || specifier.startsWith(`${forbidden}/`),
            false,
            `${file} must not import ${specifier}`,
          );
        }
      }

      if (unit.group === "apps") {
        assert.equal(
          /[/\\](apps|services)[/\\]/.test(specifier),
          false,
          `${file} must not cross-import workspace paths via ${specifier}`,
        );
      }

      if (isClientComponent) {
        for (const serverPkg of [
          "@bakinfy/api-client",
          "@bakinfy/auth",
          "@bakinfy/backend",
          "@bakinfy/database",
          "server-only",
        ]) {
          assert.equal(
            specifier === serverPkg || specifier.startsWith(`${serverPkg}/`),
            false,
            `Client Component ${file} must not import server package ${specifier}`,
          );
        }
      }
    }

    if (unit.group === "apps") {
      for (const secretName of backendOnlySecretNames) {
        assert.equal(
          content.includes(`process.env.${secretName}`),
          false,
          `${file} must not reference backend secret process.env.${secretName}`,
        );
      }
    }

    if (isClientComponent) {
      for (const secretName of clientForbiddenSecretNames) {
        assert.equal(
          content.includes(`process.env.${secretName}`),
          false,
          `Client Component ${file} must not reference server secret process.env.${secretName}`,
        );
      }
    }
  }
}

console.log(
  `verify-boundaries passed: ${allUnits.length} workspace packages, 0 cycles, 0 cross-app or server/client boundary leaks.`,
);
