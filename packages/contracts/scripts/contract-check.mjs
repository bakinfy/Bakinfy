import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(__dirname, "..");
const openapiPath = path.join(pkgRoot, "openapi", "openapi.yaml");
const generatedPath = path.join(pkgRoot, "src", "generated", "openapi-types.ts");
const cliPath = path.join(
  pkgRoot,
  "node_modules",
  "openapi-typescript",
  "bin",
  "cli.js",
);

const normalize = (value) => value.replace(/\r\n/g, "\n").trimEnd();

// 1. Validate authoritative OpenAPI 3.1.0 spec conventions (ADR-009).
const openapiYaml = readFileSync(openapiPath, "utf8");
assert.match(
  openapiYaml,
  /^openapi:\s*3\.1\.0\b/m,
  "openapi.yaml must declare openapi: 3.1.0",
);

const pathMatches = [...openapiYaml.matchAll(/^\s{2}(\/[^\s:]+):/gm)].map(
  (match) => match[1],
);
assert.ok(pathMatches.length > 0, "openapi.yaml must declare at least one path");
for (const apiPath of pathMatches) {
  assert.ok(
    apiPath.startsWith("/v1/"),
    `All OpenAPI paths must use /v1 prefix; found: ${apiPath}`,
  );
}

// 2. Verify zero drift between openapi.yaml and src/generated/openapi-types.ts.
const tempDir = mkdtempSync(path.join(tmpdir(), "bakinfy-openapi-check-"));
const tempOut = path.join(tempDir, "openapi-types.ts");

try {
  execFileSync(process.execPath, [cliPath, openapiPath, "-o", tempOut], {
    cwd: pkgRoot,
    stdio: "pipe",
  });

  const expectedTypes = normalize(readFileSync(tempOut, "utf8"));
  const committedTypes = normalize(readFileSync(generatedPath, "utf8"));

  assert.equal(
    committedTypes,
    expectedTypes,
    "Generated OpenAPI TypeScript types drifted from openapi/openapi.yaml. Run `pnpm --filter @bakinfy/contracts run generate:openapi`.",
  );
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}

// 3. Verify TypeScript compilation cleanly validates OpenAPI <-> Zod ErrorCode parity.
const tscBin = path.join(pkgRoot, "node_modules", "typescript", "bin", "tsc");
execFileSync(process.execPath, [tscBin, "-p", "tsconfig.json"], {
  cwd: pkgRoot,
  stdio: "inherit",
});

// 4. Verify runtime Zod envelope validation parity.
const distEntryUrl = pathToFileURL(path.join(pkgRoot, "dist", "index.js")).href;
const contracts = await import(distEntryUrl);

for (const code of contracts.API_ERROR_CODES) {
  assert.ok(
    openapiYaml.includes(`- ${code}`),
    `ErrorCode ${code} in src/index.ts must be declared in openapi.yaml`,
  );
}

const sampleHealth = contracts.HealthSuccessEnvelopeSchema.parse({
  data: {
    status: "ok",
    service: "bakinfy-api",
    version: "0.1.0",
    timestamp: "2026-11-25T00:00:00.000Z",
  },
  meta: {
    requestId: "req_contract_check",
    cursor: null,
  },
});
assert.equal(sampleHealth.data.status, "ok");

const sampleError = contracts.ApiErrorEnvelopeSchema.parse({
  error: {
    code: "VALIDATION_ERROR",
    message: "Invalid request payload",
    fieldErrors: { limit: ["Must be <= 100"] },
  },
  meta: {
    requestId: "req_contract_error",
  },
});
assert.equal(sampleError.error.code, "VALIDATION_ERROR");

console.log(
  `contract-check passed: OpenAPI 3.1.0 (${pathMatches.length} /v1 path), zero generated type drift, ${contracts.API_ERROR_CODES.length} error codes verified.`,
);
