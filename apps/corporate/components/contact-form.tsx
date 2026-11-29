"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  submitCorporateContact,
  type ContactFormState,
} from "../app/contact/actions";
import { AlertCircleIcon, CheckCircleIcon } from "./icons";

const INITIAL_STATE: ContactFormState = {
  status: "idle",
  submissionCount: 0,
  message: "",
  fieldErrors: {},
  values: {
    topic: "general",
    name: "",
    contact: "",
    orderReference: "",
    message: "",
  },
};

function ContactFormFields({
  state,
  formAction,
  isPending,
}: {
  state: ContactFormState;
  formAction: (payload: FormData) => void;
  isPending: boolean;
}) {
  const [topic, setTopic] = useState(state.values.topic);
  const [name, setName] = useState(state.values.name);
  const [contact, setContact] = useState(state.values.contact);
  const [orderReference, setOrderReference] = useState(state.values.orderReference);
  const [message, setMessage] = useState(state.values.message);

  const inputClass = (hasError: boolean) =>
    `mt-2 block min-h-12 w-full rounded-md border bg-surface px-3.5 py-2.5 text-base text-navy ${
      hasError ? "border-caramel ring-1 ring-caramel" : "border-border"
    }`;

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5">
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="companyWebsite">Leave this field blank</label>
        <input
          id="companyWebsite"
          name="companyWebsite"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div>
        <label htmlFor="contact-topic" className="block text-sm font-semibold text-navy">
          Topic <span className="text-cocoa">(required)</span>
        </label>
        <div className="mt-2">
          <select
            id="contact-topic"
            name="topic"
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            aria-invalid={Boolean(state.fieldErrors.topic)}
            aria-describedby={state.fieldErrors.topic ? "topic-error" : undefined}
            className={`min-h-12 w-full rounded-md border bg-surface px-3.5 py-2.5 text-base leading-normal text-navy ${
              state.fieldErrors.topic ? "border-caramel ring-1 ring-caramel" : "border-border"
            }`}
          >
            <option value="general">General bakery enquiry</option>
            <option value="custom-cake">Custom or celebration cake question</option>
            <option value="wholesale">Wholesale &amp; hospitality partnership</option>
            <option value="order-help">Existing order support</option>
            <option value="feedback">Feedback</option>
          </select>
        </div>
        {state.fieldErrors.topic ? (
          <p id="topic-error" className="mt-1.5 text-sm font-medium text-cocoa">
            {state.fieldErrors.topic}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="contact-name" className="block text-sm font-semibold text-navy">
          Full name <span className="text-cocoa">(required)</span>
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          required
          autoComplete="name"
          maxLength={120}
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-invalid={Boolean(state.fieldErrors.name)}
          aria-describedby={state.fieldErrors.name ? "name-error" : undefined}
          className={inputClass(Boolean(state.fieldErrors.name))}
        />
        {state.fieldErrors.name ? (
          <p id="name-error" className="mt-1.5 text-sm font-medium text-cocoa">
            {state.fieldErrors.name}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="contact-channel" className="block text-sm font-semibold text-navy">
          Email or phone number <span className="text-cocoa">(required)</span>
        </label>
        <input
          id="contact-channel"
          name="contact"
          type="text"
          required
          autoComplete="username"
          maxLength={254}
          value={contact}
          onChange={(event) => setContact(event.target.value)}
          aria-invalid={Boolean(state.fieldErrors.contact)}
          aria-describedby={
            state.fieldErrors.contact ? "contact-error" : "contact-helper"
          }
          className={inputClass(Boolean(state.fieldErrors.contact))}
        />
        <p id="contact-helper" className="mt-1 text-xs text-cocoa">
          Example: name@example.com or +91 98765 43210.
        </p>
        {state.fieldErrors.contact ? (
          <p id="contact-error" className="mt-1 text-sm font-medium text-cocoa">
            {state.fieldErrors.contact}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="contact-order-ref" className="block text-sm font-semibold text-navy">
          Order or quote reference <span className="text-cocoa">(optional)</span>
        </label>
        <input
          id="contact-order-ref"
          name="orderReference"
          type="text"
          maxLength={64}
          value={orderReference}
          onChange={(event) => setOrderReference(event.target.value)}
          aria-invalid={Boolean(state.fieldErrors.orderReference)}
          aria-describedby={
            state.fieldErrors.orderReference ? "order-ref-error" : undefined
          }
          className={`${inputClass(Boolean(state.fieldErrors.orderReference))} font-mono`}
        />
        {state.fieldErrors.orderReference ? (
          <p id="order-ref-error" className="mt-1.5 text-sm font-medium text-cocoa">
            {state.fieldErrors.orderReference}
          </p>
        ) : null}
      </div>

      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <label htmlFor="contact-message" className="block text-sm font-semibold text-navy">
            Message <span className="text-cocoa">(required)</span>
          </label>
          <span className="font-mono text-xs text-cocoa" aria-live="polite">
            {message.length} / 2000
          </span>
        </div>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          maxLength={2000}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          aria-invalid={Boolean(state.fieldErrors.message)}
          aria-describedby={state.fieldErrors.message ? "message-error" : undefined}
          className={`mt-2 block w-full rounded-md border bg-surface px-3.5 py-3 text-base leading-6 text-navy ${
            state.fieldErrors.message ? "border-caramel ring-1 ring-caramel" : "border-border"
          }`}
        />
        {state.fieldErrors.message ? (
          <p id="message-error" className="mt-1.5 text-sm font-medium text-cocoa">
            {state.fieldErrors.message}
          </p>
        ) : null}
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={isPending}
          aria-busy={isPending}
          className="bakinfy-pressable inline-flex min-h-12 min-w-44 cursor-pointer items-center justify-center rounded-lg bg-primary px-6 py-3 text-base font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isPending ? "Sending enquiry..." : "Send enquiry"}
        </button>
      </div>
    </form>
  );
}

export function ContactForm() {
  const [state, formAction, isPending] = useActionState(
    submitCorporateContact,
    INITIAL_STATE,
  );
  const alertRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status === "error" || state.status === "accepted") {
      alertRef.current?.focus();
    }
  }, [state]);

  return (
    <div className="rounded-xl border border-border bg-surface p-6 shadow-soft sm:p-8">
      {state.status === "error" ? (
        <div
          ref={alertRef}
          tabIndex={-1}
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-lg border border-caramel bg-background p-4 text-sm text-navy outline-none"
        >
          <AlertCircleIcon className="mt-0.5 size-5 shrink-0 text-cocoa" />
          <div className="min-w-0">
            <p className="font-semibold">{state.message}</p>
            <ul className="mt-2 list-disc pl-5 text-cocoa">
              {Object.entries(state.fieldErrors).map(([field, msg]) => (
                <li key={field}>{msg}</li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      {state.status === "accepted" ? (
        <div
          ref={alertRef}
          tabIndex={-1}
          role="status"
          className="mb-6 flex items-start gap-3 rounded-lg border border-gold bg-background p-4 text-sm text-navy outline-none"
        >
          <CheckCircleIcon className="mt-0.5 size-5 shrink-0 text-navy" />
          <div className="min-w-0">
            <p className="font-semibold">
              Enquiry received{" "}
              {state.referenceId ? (
                <span className="font-mono text-xs">({state.referenceId})</span>
              ) : null}
            </p>
            <p className="mt-1 text-cocoa">{state.message}</p>
          </div>
        </div>
      ) : null}

      <ContactFormFields
        key={state.submissionCount}
        state={state}
        formAction={formAction}
        isPending={isPending}
      />
    </div>
  );
}
