import { CheckoutDomainError } from "../checkout/checkout.service.js";

export async function uploadToSupabaseStorageIfConfigured(params: {
  filename: string;
  mimeType: string;
  buffer: Buffer;
}): Promise<{ storageMode: "supabase"; url: string } | null> {
  const isTest = process.argv.some((arg) => arg.endsWith(".test.js"));
  const supabaseUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (isTest || !supabaseUrl || !serviceRoleKey) {
    return null;
  }

  const bucket =
    process.env.SUPABASE_STORAGE_BUCKET?.trim() || "bakinfy-media";

  // Ensure public bucket exists (ignore 409 Already Exists)
  await fetch(`${supabaseUrl}/storage/v1/bucket`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${serviceRoleKey}`,
      apikey: serviceRoleKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      id: bucket,
      name: bucket,
      public: true,
    }),
  }).catch(() => undefined);

  const uploadRes = await fetch(
    `${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${encodeURIComponent(params.filename)}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serviceRoleKey}`,
        apikey: serviceRoleKey,
        "content-type": params.mimeType,
        "x-upsert": "true",
      },
      body: new Uint8Array(params.buffer),
    },
  );

  if (!uploadRes.ok) {
    const errText = await uploadRes.text().catch(() => "");
    throw new CheckoutDomainError(
      "VALIDATION_ERROR",
      502,
      `Supabase Storage upload failed (${uploadRes.status}): ${errText || "Check SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and bucket permissions."}`,
    );
  }

  return {
    storageMode: "supabase",
    url: `${supabaseUrl}/storage/v1/object/public/${bucket}/${encodeURIComponent(params.filename)}`,
  };
}
