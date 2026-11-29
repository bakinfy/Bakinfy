"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  submitCustomCakeEnquiry,
  type CustomCakeFormState,
} from "../app/custom-cakes/actions";
import { AlertCircleIcon, CheckCircleIcon } from "./icons";

const INITIAL_STATE: CustomCakeFormState = {
  status: "idle",
  submissionCount: 0,
  message: "",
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

function CustomCakeFormFields({
  state,
  formAction,
  isPending,
}: {
  state: CustomCakeFormState;
  formAction: (payload: FormData) => void;
  isPending: boolean;
}) {
  const [occasion, setOccasion] = useState(state.values.occasion);
  const [tiersOrWeight, setTiersOrWeight] = useState(state.values.tiersOrWeight);
  const [eventDate, setEventDate] = useState(state.values.eventDate);
  const [name, setName] = useState(state.values.name);
  const [contact, setContact] = useState(state.values.contact);
  const [brief, setBrief] = useState(state.values.brief);

  const inputClass = (hasError: boolean) =>
    `mt-2 block min-h-12 w-full rounded-md border bg-surface px-3.5 py-2.5 text-base text-navy ${
      hasError ? "border-caramel ring-1 ring-caramel" : "border-border"
    }`;

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5">
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="websiteUrl">Leave this field blank</label>
        <input
          id="websiteUrl"
          name="websiteUrl"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div>
        <label htmlFor="cc-occasion" className="block text-sm font-semibold text-navy">
          Occasion <span className="text-cocoa">(required)</span>
        </label>
        <div className="mt-2">
          <select
            id="cc-occasion"
            name="occasion"
            value={occasion}
            onChange={(event) => setOccasion(event.target.value)}
            className="min-h-12 w-full rounded-md border border-border bg-surface px-3.5 py-2.5 text-base leading-normal text-navy"
          >
            <option value="wedding">Wedding &amp; Engagement</option>
            <option value="birthday">Birthday Celebration</option>
            <option value="anniversary">Anniversary</option>
            <option value="corporate">Corporate Milestone</option>
            <option value="other">Other Celebration</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="cc-weight" className="block text-sm font-semibold text-navy">
            Approximate weight or tiers <span className="text-cocoa">(required)</span>
          </label>
          <input
            id="cc-weight"
            name="tiersOrWeight"
            type="text"
            required
            placeholder="e.g. 2-tier (approx. 3 kg)"
            value={tiersOrWeight}
            onChange={(event) => setTiersOrWeight(event.target.value)}
            aria-invalid={Boolean(state.fieldErrors.tiersOrWeight)}
            aria-describedby={state.fieldErrors.tiersOrWeight ? "cc-weight-error" : undefined}
            className={inputClass(Boolean(state.fieldErrors.tiersOrWeight))}
          />
          {state.fieldErrors.tiersOrWeight ? (
            <p id="cc-weight-error" className="mt-1.5 text-sm font-medium text-cocoa">
              {state.fieldErrors.tiersOrWeight}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="cc-date" className="block text-sm font-semibold text-navy">
            Preferred celebration date <span className="text-cocoa">(required)</span>
          </label>
          <input
            id="cc-date"
            name="eventDate"
            type="text"
            required
            placeholder="e.g. 14 December 2026"
            value={eventDate}
            onChange={(event) => setEventDate(event.target.value)}
            aria-invalid={Boolean(state.fieldErrors.eventDate)}
            aria-describedby={state.fieldErrors.eventDate ? "cc-date-error" : undefined}
            className={inputClass(Boolean(state.fieldErrors.eventDate))}
          />
          {state.fieldErrors.eventDate ? (
            <p id="cc-date-error" className="mt-1.5 text-sm font-medium text-cocoa">
              {state.fieldErrors.eventDate}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="cc-name" className="block text-sm font-semibold text-navy">
            Full name <span className="text-cocoa">(required)</span>
          </label>
          <input
            id="cc-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={Boolean(state.fieldErrors.name)}
            aria-describedby={state.fieldErrors.name ? "cc-name-error" : undefined}
            className={inputClass(Boolean(state.fieldErrors.name))}
          />
          {state.fieldErrors.name ? (
            <p id="cc-name-error" className="mt-1.5 text-sm font-medium text-cocoa">
              {state.fieldErrors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="cc-contact" className="block text-sm font-semibold text-navy">
            Email or phone number <span className="text-cocoa">(required)</span>
          </label>
          <input
            id="cc-contact"
            name="contact"
            type="text"
            required
            value={contact}
            onChange={(event) => setContact(event.target.value)}
            aria-invalid={Boolean(state.fieldErrors.contact)}
            aria-describedby={state.fieldErrors.contact ? "cc-contact-error" : undefined}
            className={inputClass(Boolean(state.fieldErrors.contact))}
          />
          {state.fieldErrors.contact ? (
            <p id="cc-contact-error" className="mt-1.5 text-sm font-medium text-cocoa">
              {state.fieldErrors.contact}
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <label htmlFor="cc-brief" className="block text-sm font-semibold text-navy">
          Flavour &amp; design brief <span className="text-cocoa">(required)</span>
        </label>
        <textarea
          id="cc-brief"
          name="brief"
          required
          rows={4}
          placeholder="Tell us your preferred eggless flavours, colour palette, and guest count."
          value={brief}
          onChange={(event) => setBrief(event.target.value)}
          aria-invalid={Boolean(state.fieldErrors.brief)}
          aria-describedby={state.fieldErrors.brief ? "cc-brief-error" : undefined}
          className={inputClass(Boolean(state.fieldErrors.brief))}
        />
        {state.fieldErrors.brief ? (
          <p id="cc-brief-error" className="mt-1.5 text-sm font-medium text-cocoa">
            {state.fieldErrors.brief}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="bakinfy-pressable inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-6 py-3 text-base font-semibold text-primary-foreground disabled:opacity-60"
      >
        {isPending ? "Submitting cake brief..." : "Request Custom-Cake Quote"}
      </button>
    </form>
  );
}

export function CustomCakeForm() {
  const [state, formAction, isPending] = useActionState(
    submitCustomCakeEnquiry,
    INITIAL_STATE,
  );
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status !== "idle") {
      statusRef.current?.focus();
    }
  }, [state.status, state.submissionCount]);

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
      <div ref={statusRef} tabIndex={-1} className="outline-none">
        {state.status === "submitted" ? (
          <div
            role="status"
            className="mb-6 flex items-start gap-3 rounded-lg border border-navy/25 bg-background p-4 text-navy"
          >
            <CheckCircleIcon className="mt-0.5 size-5 shrink-0 text-navy" />
            <div>
              <p className="text-sm font-semibold">
                Custom cake brief logged ({state.referenceCode})
              </p>
              <p className="mt-1 text-sm text-cocoa">{state.message}</p>
            </div>
          </div>
        ) : null}

        {state.status === "error" ? (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-lg border border-caramel/40 bg-background p-4 text-navy"
          >
            <AlertCircleIcon className="mt-0.5 size-5 shrink-0 text-caramel" />
            <p className="text-sm font-medium text-cocoa">{state.message}</p>
          </div>
        ) : null}
      </div>

      <CustomCakeFormFields
        key={state.submissionCount}
        state={state}
        formAction={formAction}
        isPending={isPending}
      />
    </div>
  );
}
