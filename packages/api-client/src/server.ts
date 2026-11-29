import "server-only";
import {
  HealthSuccessEnvelopeSchema,
  type HealthSuccessEnvelope,
  type paths,
} from "@bakinfy/contracts";

export type OpenApiHealthResponse =
  paths["/v1/health"]["get"]["responses"]["200"]["content"]["application/json"];

export interface ApiClientConfig {
  baseUrl: string;
  requestId?: string;
}

/**
 * Server-only typed API client for BAKINFY Next.js Server Components/Actions.
 * Types derive from @bakinfy/contracts OpenAPI 3.1 paths; never import into Client Components.
 */
export function createServerApiClient(config: ApiClientConfig) {
  const normalizedBaseUrl = config.baseUrl.replace(/\/+$/, "");

  return {
    async getHealth(signal?: AbortSignal): Promise<OpenApiHealthResponse> {
      const headers: Record<string, string> = {
        Accept: "application/json",
      };

      if (config.requestId) {
        headers["x-request-id"] = config.requestId;
      }

      const response = await fetch(`${normalizedBaseUrl}/v1/health`, {
        method: "GET",
        headers,
        cache: "no-store",
        signal,
      });

      if (!response.ok) {
        throw new Error(`API health check failed with status ${response.status}`);
      }

      const payload: unknown = await response.json();
      const parsed: HealthSuccessEnvelope = HealthSuccessEnvelopeSchema.parse(payload);
      return parsed;
    },
  };
}
