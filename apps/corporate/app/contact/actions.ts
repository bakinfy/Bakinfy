"use server";

import { dispatchToBackendJson } from "../../lib/server-bff";

export interface ContactFormState {
  status: "idle" | "error" | "accepted";
  submissionCount: number;
  message: string;
  referenceId?: string;
  fieldErrors: Partial<
    Record<"topic" | "name" | "contact" | "orderReference" | "message", string>
  >;
  values: {
    topic: string;
    name: string;
    contact: string;
    orderReference: string;
    message: string;
  };
}

const ALLOWED_TOPICS = new Set([
  "general",
  "custom-cake",
  "wholesale",
  "order-help",
  "feedback",
]);

export async function submitCorporateContact(
  prevState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const honeypot = String(formData.get("companyWebsite") ?? "").trim();
  const topic = String(formData.get("topic") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const contact = String(formData.get("contact") ?? "").trim();
  const orderReference = String(formData.get("orderReference") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();

  const values = { topic, name, contact, orderReference, message };
  const submissionCount = prevState.submissionCount + 1;

  if (honeypot.length > 0) {
    return {
      status: "error",
      submissionCount,
      message: "Submission could not be verified. Please try again without automated tools.",
      fieldErrors: {},
      values,
    };
  }

  const fieldErrors: ContactFormState["fieldErrors"] = {};

  if (!ALLOWED_TOPICS.has(topic)) {
    fieldErrors.topic = "Select a valid enquiry topic.";
  }
  if (name.length < 2 || name.length > 120) {
    fieldErrors.name = "Enter your full name (2 to 120 characters).";
  }

  const normalizedPhone = contact.replace(/[\s().-]/g, "");
  const looksLikeEmail =
    contact.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const looksLikePhone = /^\+?[0-9]{8,15}$/.test(normalizedPhone);

  if (!looksLikeEmail && !looksLikePhone) {
    fieldErrors.contact =
      "Enter a valid email address or phone number (for example, +91 98765 43210).";
  }
  if (orderReference.length > 64) {
    fieldErrors.orderReference = "Order reference must be 64 characters or fewer.";
  }
  if (message.length < 10 || message.length > 2000) {
    fieldErrors.message = "Message must be between 10 and 2000 characters.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      status: "error",
      submissionCount,
      message: "Please review the highlighted fields before sending.",
      fieldErrors,
      values,
    };
  }

  const { status, payload } = await dispatchToBackendJson(null, {
    method: "POST",
    path: "/enquiries/contact",
    body: {
      topic,
      name,
      contact,
      orderReference,
      message,
    },
  });

  if (status < 200 || status >= 300) {
    const errMsg =
      (payload as { error?: { message?: string } } | null)?.error?.message ??
      "Could not send your enquiry right now. Please try again.";
    return {
      status: "error",
      submissionCount,
      message: errMsg,
      fieldErrors: {},
      values,
    };
  }

  const referenceId =
    (payload as { data?: { referenceId?: string } } | null)?.data?.referenceId ??
    "ENQ-RECEIVED";

  return {
    status: "accepted",
    submissionCount,
    referenceId,
    message:
      "Thank you — your enquiry has been sent to our Varanasi team. We will reply using the contact details you provided.",
    fieldErrors: {},
    values: {
      topic: "general",
      name: "",
      contact: "",
      orderReference: "",
      message: "",
    },
  };
}
