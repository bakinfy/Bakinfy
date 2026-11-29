import { createBakinfyEngine, type BakinfyEngine } from "./engine.js";
import { AdminControlService } from "./modules/admin/admin-control.service.js";
import { AdminService } from "./modules/admin/admin.service.js";
import { CheckoutService } from "./modules/checkout/checkout.service.js";
import { PartnersService } from "./modules/partners/partners.service.js";

export interface TestInjectInput {
  method: string;
  url: string;
  payload?: unknown;
  headers?: Record<string, string>;
}

export interface TestInjectResponse {
  statusCode: number;
  headers: Record<string, string>;
  // Matches Fastify light-my-request Response.json() for ported integration tests.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  json: <T = any>() => T;
}

type ServiceConstructor<T> = abstract new (...args: never[]) => T;

export interface BackendTestApp {
  engine: BakinfyEngine;
  init(): Promise<void>;
  close(): Promise<void>;
  get<T>(serviceClass: ServiceConstructor<T>): T;
  inject(input: TestInjectInput): Promise<TestInjectResponse>;
}

export async function createBackendTestApp(): Promise<BackendTestApp> {
  const engine = createBakinfyEngine();
  await engine.init();

  return {
    engine,
    async init() {
      await engine.init();
    },
    async close() {
      await engine.persistence.close();
    },
    get<T>(serviceClass: ServiceConstructor<T>): T {
      if (serviceClass === (CheckoutService as unknown)) {
        return engine.checkoutService as unknown as T;
      }
      if (serviceClass === (AdminService as unknown)) {
        return engine.adminService as unknown as T;
      }
      if (serviceClass === (PartnersService as unknown)) {
        return engine.partnersService as unknown as T;
      }
      if (serviceClass === (AdminControlService as unknown)) {
        return engine.controlService as unknown as T;
      }
      throw new Error(`Unsupported test service lookup: ${serviceClass.name}`);
    },
    async inject(input) {
      const parsed = new URL(input.url, "http://localhost");
      const query: Record<string, string> = {};
      for (const [k, v] of parsed.searchParams.entries()) {
        query[k] = v;
      }

      const rawBody =
        typeof input.payload === "string"
          ? Buffer.from(input.payload, "utf8")
          : input.payload !== undefined
            ? Buffer.from(JSON.stringify(input.payload), "utf8")
            : undefined;

      let parsedBody: unknown = input.payload;
      if (typeof input.payload === "string") {
        try {
          parsedBody = JSON.parse(input.payload);
        } catch {
          parsedBody = input.payload;
        }
      }

      const result = await engine.dispatch({
        method: input.method,
        path: parsed.pathname,
        query,
        body: parsedBody,
        rawBody,
        headers: input.headers,
      });

      const headers: Record<string, string> =
        result.kind === "binary"
          ? {
              "content-type": result.contentType,
              "cache-control": result.cacheControl,
            }
          : { "content-type": "application/json; charset=utf-8" };

      return {
        statusCode: result.status,
        headers,
        json() {
          if (result.kind !== "json") {
            throw new Error("Expected JSON test response");
          }
          return result.payload as never;
        },
      };
    },
  };
}
