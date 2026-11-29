"use server";

import { z } from "zod";
import { dispatchToBackendJson } from "../../lib/server-bff";

const CustomCakeEnquirySchema = z.object({
  occasion: z.enum(["wedding", "birthday", "anniversary", "corporate", "other"]),
  tiersOrWeight: z
    .string()
    .trim()
    .min(2, "Specify approximate weight or tier count (for example, 2-tier or 3 kg).")
    .max(80, "Keep tier/weight note under 80 characters."),
  eventDate: z
    .string()
    .trim()
    .min(4, "Provide your preferred celebration date.")
    .max(40, "Date note is too long."),
  name: z
    .string()
    .trim()
    .min(2, "Enter your full name.")
    .max(120, "Name must be 120 characters or fewer."),
  contact: z
    .string()
    .trim()
    .min(5, "Enter a valid email address or Indian mobile number.")
    .max(254, "Contact detail must be 254 characters or fewer.")
    .refine((value) => {
      const isEmail = z.string().email().safeParse(value).success;
      const digits = value.replace(/[\s().-]/g, "");
      const isPhone = /^\+?[1-9]\d{9,14}$/.test(digits);
      return isEmail || isPhone;
    }, "Enter a valid email address or phone number (for example, +91 98765 43210)."),
  brief: z
    .string()
    .trim()
    .min(12, "Describe your flavour preferences, theme, or guest count (at least 12 characters).")
    .max(2000, "Design brief must be 2000 characters or fewer."),
  honeypot: z.string().max(0).optional(),
});

export interface CustomCakeFormState {
  status: "idle" | "error" | "submitted";
  submissionCount: number;
  referenceCode?: string;
  message: string;
  fieldErrors: Partial<
    Record<"occasion" | "tiersOrWeight" | "eventDate" | "name" | "contact" | "brief", string>
  >;
  values: {
    occasion: string;
    tiersOrWeight: string;
    eventDate: string;
    name: string;
    contact: string;
    brief: string;
  };
}

export async function submitCustomCakeEnquiry(
  prevState: CustomCakeFormState,
  formData: FormData,
): Promise<CustomCakeFormState> {
  const raw = {
    occasion: String(formData.get("occasion") ?? "wedding"),
    tiersOrWeight: String(formData.get("tiersOrWeight") ?? ""),
    eventDate: String(formData.get("eventDate") ?? ""),
    name: String(formData.get("name") ?? ""),
    contact: String(formData.get("contact") ?? ""),
    brief: String(formData.get("brief") ?? ""),
    honeypot: String(formData.get("websiteUrl") ?? ""),
  };

  if (raw.honeypot.trim().length > 0) {
    return {
      status: "submitted",
      submissionCount: prevState.submissionCount + 1,
      referenceCode: "CCQ-RECEIVED",
      message: "Custom cake enquiry received.",
      fieldErrors: {},
      values: {
        occasion: "wedding",
        tiersOrWeight: "",
        eventDate: "",
        name: "",
        contact: "",
        brief: "",
      },
    };
  }

  const parsed = CustomCakeEnquirySchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: CustomCakeFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof CustomCakeFormState["fieldErrors"] | undefined;
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }

    return {
      status: "error",
      submissionCount: prevState.submissionCount + 1,
      message: "Please review the highlighted fields before submitting your cake brief.",
      fieldErrors,
      values: {
        occasion: raw.occasion,
        tiersOrWeight: raw.tiersOrWeight,
        eventDate: raw.eventDate,
        name: raw.name,
        contact: raw.contact,
        brief: raw.brief,
      },
    };
  }

  const { status, payload } = await dispatchToBackendJson(null, {
    method: "POST",
    path: "/quotes/custom",
    body: {
      occasion: parsed.data.occasion,
      tiersOrWeight: parsed.data.tiersOrWeight,
      eventDate: parsed.data.eventDate,
      customerName: parsed.data.name,
      contact: parsed.data.contact,
      brief: parsed.data.brief,
    },
  });

  if (status < 200 || status >= 300) {
    const errMsg =
      (payload as { error?: { message?: string } } | null)?.error?.message ??
      "Could not save your custom cake enquiry right now. Please try again.";
    return {
      status: "error",
      submissionCount: prevState.submissionCount + 1,
      message: errMsg,
      fieldErrors: {},
      values: {
        occasion: raw.occasion,
        tiersOrWeight: raw.tiersOrWeight,
        eventDate: raw.eventDate,
        name: raw.name,
        contact: raw.contact,
        brief: raw.brief,
      },
    };
  }

  const referenceCode =
    (payload as { data?: { quote?: { referenceCode?: string } } } | null)?.data
      ?.quote?.referenceCode ?? "CCQ-RECEIVED";

  return {
    status: "submitted",
    submissionCount: prevState.submissionCount + 1,
    referenceCode,
    message:
      "Thank you. Your custom 100% eggless cake brief has been saved for quotation review by our Varanasi pastry team.",
    fieldErrors: {},
    values: {
      occasion: "wedding",
      tiersOrWeight: "",
      eventDate: "",
      name: "",
      contact: "",
      brief: "",
    },
  };
}
