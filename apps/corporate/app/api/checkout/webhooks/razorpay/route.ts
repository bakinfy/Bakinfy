import { proxyBackendResponse } from "../../../../../lib/server-bff";

export async function POST(request: Request) {
  const rawText = await request.text();
  const rawBody = Buffer.from(rawText, "utf8");
  const signature = request.headers.get("x-razorpay-signature") ?? undefined;
  const eventId = request.headers.get("x-razorpay-event-id") ?? undefined;

  return proxyBackendResponse(request, {
    method: "POST",
    path: "/webhooks/razorpay",
    rawBody,
    headers: {
      ...(signature ? { "x-razorpay-signature": signature } : {}),
      ...(eventId ? { "x-razorpay-event-id": eventId } : {}),
    },
  });
}
