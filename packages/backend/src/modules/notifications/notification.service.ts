import { randomUUID } from "node:crypto";
import { formatInrFromPaise } from "@bakinfy/utilities";
import { RuntimePersistenceService } from "../persistence/runtime-persistence.service.js";

export interface NotificationDispatchLog {
  id: string;
  channel: "email" | "whatsapp";
  eventType:
    | "order_paid"
    | "quote_updated"
    | "custom_quote_submitted"
    | "contact_enquiry";
  referenceCode: string;
  recipientMasked: string;
  status: "sent" | "skipped_unconfigured" | "failed";
  providerMessageId?: string | null;
  detail: string;
  createdAt: string;
}

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "***";
  const prefix = local.slice(0, 2);
  return `${prefix}***@${domain}`;
}

function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 4) return "***";
  return `******${digits.slice(-4)}`;
}

function normalizeWhatsAppDigits(rawPhone: string): string | null {
  const digits = rawPhone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length >= 11 && digits.length <= 15) return digits;
  return null;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function resolveResendFromEmail(): string {
  const raw = (process.env.RESEND_FROM_EMAIL ?? "")
    .trim()
    .replace(/^['"]+|['"]+$/g, "")
    .replace(/[\r\n]+/g, " ")
    .trim();

  const plainEmailRe = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/;
  const namedEmailRe = /^[^<>]+<[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+>$/;

  if (plainEmailRe.test(raw) || namedEmailRe.test(raw)) {
    return raw;
  }

  const embeddedEmail = raw.match(/([^\s<>@'"]+@[^\s<>@'"]+\.[^\s<>@'"]+)/);
  if (embeddedEmail?.[1]) {
    return `BAKINFY <${embeddedEmail[1]}>`;
  }

  return "BAKINFY <orders@bakinfy.com>";
}

export class NotificationService {
  private readonly logs: NotificationDispatchLog[] = [];

  constructor(private readonly persistence: RuntimePersistenceService) {}

  async onModuleInit() {
    const parsed = await this.persistence.load<{
      logs?: NotificationDispatchLog[];
    }>("notification_logs", "notification-logs.json");
    if (Array.isArray(parsed?.logs)) {
      this.logs.splice(0, this.logs.length, ...parsed.logs.slice(0, 200));
    }
  }

  private persistLogs() {
    void this.persistence.save("notification_logs", "notification-logs.json", {
      logs: this.logs.slice(0, 200),
    });
  }

  private recordLog(entry: Omit<NotificationDispatchLog, "id" | "createdAt">) {
    this.logs.unshift({
      ...entry,
      id: `ntf-${randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    });
    if (this.logs.length > 200) {
      this.logs.length = 200;
    }
    this.persistLogs();
  }

  private isTestProcess(): boolean {
    return process.argv.some((arg) => arg.endsWith(".test.js"));
  }

  getChannelStatus() {
    const resendConfigured = Boolean(process.env.RESEND_API_KEY?.trim());
    const whatsappConfigured = Boolean(
      process.env.WHATSAPP_ACCESS_TOKEN?.trim() &&
        process.env.WHATSAPP_PHONE_NUMBER_ID?.trim(),
    );
    return {
      emailConfigured: resendConfigured,
      emailProvider: "Resend",
      whatsappConfigured,
      whatsappProvider: "Meta WhatsApp Business Cloud API",
      recentLogs: this.logs.slice(0, 30),
    };
  }

  private getPublicSiteUrl(): string {
    return (
      (process.env.BAKINFY_SITE_URL ?? process.env.PUBLIC_SITE_URL)
        ?.trim()
        .replace(/\/+$/, "") || "https://www.bakinfy.com"
    );
  }

  private async sendEmail(params: {
    eventType: NotificationDispatchLog["eventType"];
    referenceCode: string;
    toEmail: string;
    subject: string;
    html: string;
    text: string;
  }) {
    const apiKey = process.env.RESEND_API_KEY?.trim();
    const from = resolveResendFromEmail();

    if (!apiKey || this.isTestProcess()) {
      this.recordLog({
        channel: "email",
        eventType: params.eventType,
        referenceCode: params.referenceCode,
        recipientMasked: maskEmail(params.toEmail),
        status: "skipped_unconfigured",
        detail: this.isTestProcess()
          ? "Skipped live Resend HTTP call in test run"
          : "RESEND_API_KEY not configured yet",
      });
      return;
    }

    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [params.toEmail],
          subject: params.subject,
          html: params.html,
          text: params.text,
        }),
        signal: AbortSignal.timeout(6000),
      });
      const json = (await res.json().catch(() => null)) as {
        id?: string;
        message?: string;
      } | null;

      if (!res.ok) {
        this.recordLog({
          channel: "email",
          eventType: params.eventType,
          referenceCode: params.referenceCode,
          recipientMasked: maskEmail(params.toEmail),
          status: "failed",
          detail: json?.message ?? `Resend HTTP ${res.status}`,
        });
        return;
      }

      this.recordLog({
        channel: "email",
        eventType: params.eventType,
        referenceCode: params.referenceCode,
        recipientMasked: maskEmail(params.toEmail),
        status: "sent",
        providerMessageId: json?.id ?? null,
        detail: params.subject,
      });
    } catch (err) {
      this.recordLog({
        channel: "email",
        eventType: params.eventType,
        referenceCode: params.referenceCode,
        recipientMasked: maskEmail(params.toEmail),
        status: "failed",
        detail: err instanceof Error ? err.message : "Network error",
      });
    }
  }

  private async sendWhatsAppMessage(params: {
    eventType: NotificationDispatchLog["eventType"];
    referenceCode: string;
    toPhone: string;
    textBody: string;
    templateParams?: readonly string[];
  }) {
    const token = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
    const normalized = normalizeWhatsAppDigits(params.toPhone);

    if (!normalized) {
      return;
    }

    if (!token || !phoneNumberId || this.isTestProcess()) {
      this.recordLog({
        channel: "whatsapp",
        eventType: params.eventType,
        referenceCode: params.referenceCode,
        recipientMasked: maskPhone(params.toPhone),
        status: "skipped_unconfigured",
        detail: this.isTestProcess()
          ? "Skipped live WhatsApp HTTP call in test run"
          : "WHATSAPP_ACCESS_TOKEN or WHATSAPP_PHONE_NUMBER_ID not configured yet",
      });
      return;
    }

    const templateName = process.env.WHATSAPP_ORDER_TEMPLATE_NAME?.trim();
    const payload =
      templateName &&
      params.eventType === "order_paid" &&
      params.templateParams
        ? {
            messaging_product: "whatsapp",
            to: normalized,
            type: "template",
            template: {
              name: templateName,
              language: { code: "en_IN" },
              components: [
                {
                  type: "body",
                  parameters: params.templateParams.map((txt) => ({
                    type: "text",
                    text: txt,
                  })),
                },
              ],
            },
          }
        : {
            messaging_product: "whatsapp",
            recipient_type: "individual",
            to: normalized,
            type: "text",
            text: { preview_url: true, body: params.textBody },
          };

    try {
      const res = await fetch(
        `https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "content-type": "application/json",
          },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(6000),
        },
      );
      const json = (await res.json().catch(() => null)) as {
        messages?: { id?: string }[];
        error?: { message?: string };
      } | null;

      if (!res.ok) {
        this.recordLog({
          channel: "whatsapp",
          eventType: params.eventType,
          referenceCode: params.referenceCode,
          recipientMasked: maskPhone(params.toPhone),
          status: "failed",
          detail: json?.error?.message ?? `WhatsApp HTTP ${res.status}`,
        });
        return;
      }

      this.recordLog({
        channel: "whatsapp",
        eventType: params.eventType,
        referenceCode: params.referenceCode,
        recipientMasked: maskPhone(params.toPhone),
        status: "sent",
        providerMessageId: json?.messages?.[0]?.id ?? null,
        detail: "Delivered to WhatsApp Cloud API",
      });
    } catch (err) {
      this.recordLog({
        channel: "whatsapp",
        eventType: params.eventType,
        referenceCode: params.referenceCode,
        recipientMasked: maskPhone(params.toPhone),
        status: "failed",
        detail: err instanceof Error ? err.message : "Network error",
      });
    }
  }

  async sendOrderPaidNotifications(params: {
    publicReference: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    totalPaise: number;
    deliveryArea: string;
    deliveryDate: string;
    deliverySlotLabel: string;
    items: readonly {
      productTitle: string;
      variantLabel: string;
      quantity: number;
    }[];
    guestToken?: string;
    paymentMethod?: "razorpay" | "cod";
  }) {
    const isCod = params.paymentMethod === "cod";
    const baseUrl = this.getPublicSiteUrl();
    const orderLink = params.guestToken
      ? `${baseUrl}/order/confirmation/${encodeURIComponent(params.publicReference)}?token=${encodeURIComponent(params.guestToken)}`
      : `${baseUrl}/track-order`;
    const invoiceLink = params.guestToken
      ? `${baseUrl}/invoice/order/${encodeURIComponent(params.publicReference)}?token=${encodeURIComponent(params.guestToken)}`
      : `${baseUrl}/track-order`;

    const formattedTotal = formatInrFromPaise(params.totalPaise);
    const itemsSummary = params.items
      .map((i) => `${i.quantity} × ${i.productTitle} (${i.variantLabel})`)
      .join(", ");

    const itemsHtml = params.items
      .map(
        (i) =>
          `<li>${i.quantity} × ${escapeHtml(i.productTitle)} (${escapeHtml(i.variantLabel)})</li>`,
      )
      .join("");

    const emailHtml = `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#182D71;background:#F7F2E8;padding:24px;border-radius:12px;">
        <p style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#A66C4C;margin:0;">BAKINFY · 100% Eggless Bakery</p>
        <h1 style="margin:8px 0 12px;font-size:24px;">Thank you, ${escapeHtml(params.customerName)}!</h1>
        <p style="margin:0 0 12px;color:#563B32;">Your order <strong>${escapeHtml(params.publicReference)}</strong> (${escapeHtml(formattedTotal)}${isCod ? " · Cash on Delivery" : ""}) is confirmed and queued for fresh preparation.</p>
        <ul style="color:#182D71;padding-left:18px;">${itemsHtml}</ul>
        <p style="margin:12px 0;color:#563B32;font-size:13px;">Schedule: ${escapeHtml(params.deliveryDate)} · ${escapeHtml(params.deliverySlotLabel)}<br/>Location: ${escapeHtml(params.deliveryArea)}</p>
        <p style="margin:18px 0 8px;">
          <a href="${orderLink}" style="display:inline-block;background:#182D71;color:#FFFFFF;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600;margin-right:8px;">View Order</a>
          <a href="${invoiceLink}" style="display:inline-block;background:#C6A66B;color:#182D71;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600;">Download GST Invoice</a>
        </p>
        <p style="margin-top:16px;font-size:12px;color:#563B32;">Questions? Call/WhatsApp +91 83180 00757 · hello@bakinfy.com</p>
      </div>
    `;

    const textMessage = [
      `BAKINFY Order Confirmed: ${params.publicReference}${isCod ? " (Cash on Delivery)" : ""}`,
      isCod
        ? `Hi ${params.customerName}, your COD order is confirmed. Pay ${formattedTotal} by cash/UPI on delivery for: ${itemsSummary}.`
        : `Hi ${params.customerName}, we received ${formattedTotal} for: ${itemsSummary}.`,
      `Schedule: ${params.deliveryDate} (${params.deliverySlotLabel}) · ${params.deliveryArea}`,
      `View Order: ${orderLink}`,
      `Invoice PDF: ${invoiceLink}`,
    ].join("\n");

    const tasks: Promise<void>[] = [
      this.sendWhatsAppMessage({
        eventType: "order_paid",
        referenceCode: params.publicReference,
        toPhone: params.customerPhone,
        textBody: textMessage,
        templateParams: [
          params.customerName,
          params.publicReference,
          formattedTotal,
          invoiceLink,
        ],
      }),
    ];

    if (params.customerEmail.trim().length > 0) {
      tasks.push(
        this.sendEmail({
          eventType: "order_paid",
          referenceCode: params.publicReference,
          toEmail: params.customerEmail,
          subject: `BAKINFY Order Confirmed · ${params.publicReference} (${formattedTotal}${isCod ? " COD" : ""})`,
          html: emailHtml,
          text: textMessage,
        }),
      );
    }

    await Promise.all(tasks);
  }

  async sendQuoteUpdatedNotifications(params: {
    referenceCode: string;
    customerName: string;
    contact: string;
    occasion: string;
    status: string;
    quotedAmountPaise: number | null;
    adminNote: string | null;
  }) {
    const baseUrl = this.getPublicSiteUrl();
    const quotedAmount =
      typeof params.quotedAmountPaise === "number"
        ? formatInrFromPaise(params.quotedAmountPaise)
        : "To be confirmed";

    const statusLabel = params.status.replace(/_/g, " ");
    const textBody = [
      `BAKINFY Custom Cake Update (${params.referenceCode})`,
      `Hi ${params.customerName}, your custom cake request for ${params.occasion} is now: ${statusLabel}.`,
      typeof params.quotedAmountPaise === "number"
        ? `Quoted Amount: ${quotedAmount}`
        : "",
      params.adminNote ? `Chef Note: ${params.adminNote}` : "",
      `Reply on WhatsApp (+91 83180 00757) or visit ${baseUrl}/custom-cakes.`,
    ]
      .filter(Boolean)
      .join("\n");

    const tasks: Promise<void>[] = [];
    const trimmed = params.contact.trim();

    if (trimmed.includes("@")) {
      tasks.push(
        this.sendEmail({
          eventType: "quote_updated",
          referenceCode: params.referenceCode,
          toEmail: trimmed,
          subject: `BAKINFY Custom Cake Quote ${params.referenceCode} — ${statusLabel}`,
          html: `
            <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#182D71;background:#F7F2E8;padding:24px;border-radius:12px;">
              <p style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#A66C4C;margin:0;">BAKINFY Custom Creations</p>
              <h1 style="margin:8px 0 12px;font-size:24px;">Custom Cake Update · ${escapeHtml(params.referenceCode)}</h1>
              <p style="color:#563B32;">Hi ${escapeHtml(params.customerName)}, your request for <strong>${escapeHtml(params.occasion)}</strong> is now marked <strong>${escapeHtml(statusLabel)}</strong>.</p>
              ${typeof params.quotedAmountPaise === "number" ? `<p style="font-size:18px;font-weight:700;">Quoted Price: ${escapeHtml(quotedAmount)}</p>` : ""}
              ${params.adminNote ? `<p style="color:#563B32;">Chef&apos;s Note: ${escapeHtml(params.adminNote)}</p>` : ""}
              <p style="font-size:12px;color:#563B32;">Confirm your booking on WhatsApp +91 83180 00757 or reply to this email.</p>
            </div>
          `,
          text: textBody,
        }),
      );
    }

    if (normalizeWhatsAppDigits(trimmed)) {
      tasks.push(
        this.sendWhatsAppMessage({
          eventType: "quote_updated",
          referenceCode: params.referenceCode,
          toPhone: trimmed,
          textBody,
        }),
      );
    }

    await Promise.all(tasks);
  }

  private resolveAlertRecipients(emails: readonly string[]): string[] {
    const candidates = [
      process.env.BAKINFY_ADMIN_EMAIL?.trim() ?? "",
      ...emails.map((email) => email.trim().toLowerCase()),
    ].filter((email) => email.includes("@"));
    if (candidates.length === 0) {
      candidates.push("hello@bakinfy.com");
    }
    return [...new Set(candidates)];
  }

  async sendCustomQuoteSubmittedNotifications(params: {
    referenceCode: string;
    customerName: string;
    contact: string;
    occasion: string;
    tiersOrWeight: string;
    eventDate: string;
    brief: string;
    notifyAdminEmails: readonly string[];
  }) {
    const baseUrl = this.getPublicSiteUrl();
    const recipients = this.resolveAlertRecipients(params.notifyAdminEmails);
    const adminText = [
      `New Custom Cake Enquiry: ${params.referenceCode}`,
      `Customer: ${params.customerName} (${params.contact})`,
      `Occasion: ${params.occasion} · ${params.tiersOrWeight}`,
      `Event Date: ${params.eventDate}`,
      `Brief: ${params.brief}`,
      `Review in Admin Quotes: ${baseUrl}/admin/quotes`,
    ].join("\n");

    const tasks: Promise<void>[] = recipients.map((toEmail) =>
      this.sendEmail({
        eventType: "custom_quote_submitted",
        referenceCode: params.referenceCode,
        toEmail,
        subject: `New Custom Cake Request · ${params.referenceCode} (${params.occasion})`,
        html: `
          <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#182D71;background:#F7F2E8;padding:24px;border-radius:12px;">
            <p style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#A66C4C;margin:0;">BAKINFY Custom Creations</p>
            <h1 style="margin:8px 0 12px;font-size:22px;">New Quote Request · ${escapeHtml(params.referenceCode)}</h1>
            <p style="color:#563B32;"><strong>${escapeHtml(params.customerName)}</strong> (${escapeHtml(params.contact)}) requested a custom <strong>${escapeHtml(params.occasion)}</strong> cake.</p>
            <p style="color:#563B32;"><strong>Weight / Tiers:</strong> ${escapeHtml(params.tiersOrWeight)}<br/><strong>Event Date:</strong> ${escapeHtml(params.eventDate)}</p>
            <p style="background:#FFFFFF;padding:12px 14px;border-radius:8px;color:#182D71;">${escapeHtml(params.brief)}</p>
            <p style="margin-top:16px;"><a href="${escapeHtml(baseUrl)}/admin/quotes" style="display:inline-block;background:#182D71;color:#FFFFFF;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600;">Open Admin Quotes</a></p>
          </div>
        `,
        text: adminText,
      }),
    );

    const trimmedContact = params.contact.trim();
    if (trimmedContact.includes("@")) {
      tasks.push(
        this.sendEmail({
          eventType: "custom_quote_submitted",
          referenceCode: params.referenceCode,
          toEmail: trimmedContact,
          subject: `BAKINFY Custom Cake Brief Received · ${params.referenceCode}`,
          html: `
            <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#182D71;background:#F7F2E8;padding:24px;border-radius:12px;">
              <p style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#A66C4C;margin:0;">BAKINFY Varanasi</p>
              <h1 style="margin:8px 0 12px;font-size:22px;">Brief Received · ${escapeHtml(params.referenceCode)}</h1>
              <p style="color:#563B32;">Hi ${escapeHtml(params.customerName)}, our pastry chefs have received your custom <strong>${escapeHtml(params.occasion)}</strong> cake request (${escapeHtml(params.tiersOrWeight)}) for ${escapeHtml(params.eventDate)} and will prepare your quotation soon.</p>
              <p style="font-size:12px;color:#563B32;">Questions? Reply to this email or WhatsApp +91 83180 00757.</p>
            </div>
          `,
          text: `Hi ${params.customerName}, BAKINFY has received your custom cake brief (${params.referenceCode}) for ${params.eventDate}. Our team will share your quote shortly.`,
        }),
      );
    }

    await Promise.all(tasks);
  }

  async sendContactEnquiryNotifications(params: {
    referenceId: string;
    topic: string;
    name: string;
    contact: string;
    orderReference?: string;
    message: string;
    notifyAdminEmails: readonly string[];
  }) {
    const recipients = this.resolveAlertRecipients(params.notifyAdminEmails);
    const adminText = [
      `New Website Contact Enquiry: ${params.referenceId}`,
      `Topic: ${params.topic}`,
      `Name: ${params.name}`,
      `Contact: ${params.contact}`,
      params.orderReference ? `Order Ref: ${params.orderReference}` : "",
      `Message: ${params.message}`,
    ]
      .filter(Boolean)
      .join("\n");

    const tasks: Promise<void>[] = recipients.map((toEmail) =>
      this.sendEmail({
        eventType: "contact_enquiry",
        referenceCode: params.referenceId,
        toEmail,
        subject: `BAKINFY Contact Enquiry · ${params.referenceId} (${params.topic})`,
        html: `
          <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#182D71;background:#F7F2E8;padding:24px;border-radius:12px;">
            <p style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#A66C4C;margin:0;">BAKINFY Contact Desk</p>
            <h1 style="margin:8px 0 12px;font-size:22px;">${escapeHtml(params.referenceId)} · ${escapeHtml(params.topic)}</h1>
            <p style="color:#563B32;"><strong>From:</strong> ${escapeHtml(params.name)} (${escapeHtml(params.contact)})</p>
            ${params.orderReference ? `<p style="color:#563B32;"><strong>Order Ref:</strong> ${escapeHtml(params.orderReference)}</p>` : ""}
            <p style="background:#FFFFFF;padding:12px 14px;border-radius:8px;color:#182D71;">${escapeHtml(params.message)}</p>
          </div>
        `,
        text: adminText,
      }),
    );

    const trimmedContact = params.contact.trim();
    if (trimmedContact.includes("@")) {
      tasks.push(
        this.sendEmail({
          eventType: "contact_enquiry",
          referenceCode: params.referenceId,
          toEmail: trimmedContact,
          subject: `We received your BAKINFY message · ${params.referenceId}`,
          html: `
            <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#182D71;background:#F7F2E8;padding:24px;border-radius:12px;">
              <p style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#A66C4C;margin:0;">BAKINFY Varanasi</p>
              <h1 style="margin:8px 0 12px;font-size:22px;">Message Received · ${escapeHtml(params.referenceId)}</h1>
              <p style="color:#563B32;">Hi ${escapeHtml(params.name)}, thanks for reaching out to BAKINFY. Our team will respond shortly.</p>
            </div>
          `,
          text: `Hi ${params.name}, BAKINFY has received your message (${params.referenceId}). Our Varanasi team will reply shortly.`,
        }),
      );
    }

    await Promise.all(tasks);
  }
}
