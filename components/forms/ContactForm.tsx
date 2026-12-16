"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import { organiser } from "@/lib/site";
import { contact } from "@/lib/content";
import {
  ROLES,
  LIMITS,
  validateContact,
  type FieldErrors,
} from "@/lib/contact";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success" }
  | { kind: "error"; message: string };

type ContactFieldErrors = FieldErrors & {
  phone?: string;
};

const fieldBase =
  "w-full rounded-xl border border-void/20 bg-white px-4 py-3.5 text-base text-void placeholder:text-void/35 transition-colors duration-200 focus:border-green-ink focus:outline-none focus:ring-2 focus:ring-green/20 aria-[invalid=true]:border-[#b3261e] aria-[invalid=true]:focus:ring-[#b3261e]/10";

const PHONE_LIMIT = 30;

function validatePhone(value: string): string | undefined {
  const phone = value.trim();

  if (!phone) {
    return "Please enter your phone number.";
  }

  if (!/^\+?[\d\s()-]+$/.test(phone)) {
    return "Please enter a valid phone number.";
  }

  const digits = phone.replace(/\D/g, "");

  if (digits.length < 7 || digits.length > 15) {
    return "Please enter a valid phone number.";
  }

  if (!phone.startsWith("+") && digits.length !== 10) {
    return "Enter a 10-digit Indian number or include your country code.";
  }

  return undefined;
}

function normalizePhone(value: string): string {
  const phone = value.trim();
  const digits = phone.replace(/\D/g, "");

  return phone.startsWith("+")
    ? `+${digits}`
    : `+91${digits}`;
}

export function ContactForm() {
  const uid = useId();
  const id = (n: string) => `${uid}-${n}`;

  const formRef = useRef<HTMLFormElement>(null);
  const startedAt = useRef<number>(0);

  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [msgLen, setMsgLen] = useState(0);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const read = () => {
    const fd = new FormData(formRef.current!);

    return {
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      role: String(fd.get("role") ?? ""),
      message: String(fd.get("message") ?? ""),
      website: String(fd.get("website") ?? ""),
      startedAt: startedAt.current,
    };
  };

  const validateForm = (
    data: ReturnType<typeof read>,
  ): ContactFieldErrors => {
    const next: ContactFieldErrors = {
      ...validateContact(data),
    };

    const phoneError = validatePhone(data.phone);

    if (phoneError) {
      next.phone = phoneError;
    }

    return next;
  };

  const focusFirst = (errs: ContactFieldErrors) => {
    const first = (
      ["name", "email", "phone", "role", "message"] as const
    ).find((key) => errs[key]);

    if (first) {
      document.getElementById(id(first))?.focus();
    }
  };

  const onBlurField = (key: keyof ContactFieldErrors) => {
    if (!errors[key]) return;

    const next = validateForm(read());

    setErrors((current) => ({
      ...current,
      [key]: next[key],
    }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();

    if (status.kind === "submitting") return;

    const data = read();
    const errs = validateForm(data);

    setErrors(errs);

    if (Object.keys(errs).length) {
      focusFirst(errs);
      return;
    }

    setStatus({ kind: "submitting" });

    try {
      const res = await fetch("/api/contact", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          ...data,
          phone: normalizePhone(data.phone),
        }),
      });

      const body: {
        ok?: boolean;
        message?: string;
        fields?: ContactFieldErrors;
      } = await res.json();

      if (res.ok && body.ok) {
        setStatus({ kind: "success" });

        track("contact_form_submit", {
          role: data.role,
        });

        formRef.current?.reset();
        setMsgLen(0);
        setErrors({});

        return;
      }

      if (body.fields) {
        setErrors(body.fields);
        focusFirst(body.fields);
      }

      setStatus({
        kind: "error",

        message:
          body.message ||
          (body.fields
            ? "Please check the highlighted fields."
            : `Message not sent. Please email ${organiser.email} or call ${organiser.phone}.`),
      });
    } catch {
      setStatus({
        kind: "error",
        message:
          "We couldn't reach the server. Check your connection and try again.",
      });
    }
  }

  const busy = status.kind === "submitting";

  return (
    <div className="relative min-w-0 text-void">

      {/* ========================================
          FORM HEADING
      ======================================== */}

      <div className="flex items-start justify-between gap-5">

        <h2 className="font-display text-[clamp(1.85rem,4.35vw,4.85rem)] font-extrabold leading-[0.98] tracking-[-0.05em]">
          {contact.form.title}
        </h2>

        {/* SW 2027 stamp */}

        <div
          aria-hidden="true"
          className="grid size-14 shrink-0 rotate-6 place-items-center rounded-lg border-2 border-dashed border-void bg-green font-display text-xs font-extrabold leading-none md:size-16"
        >
          <span className="text-center">
            SW
            <br />
            2027
          </span>
        </div>

      </div>

      <AnimatePresence mode="wait" initial={false}>

        {/* ========================================
            SUCCESS STATE
        ======================================== */}

        {status.kind === "success" ? (
          <motion.div
            key="ok"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="status"
            aria-live="polite"
            className="on-green relative mt-8 rounded-2xl bg-green p-6 md:p-8"
          >

            <span
              aria-hidden="true"
              className="grid size-12 place-items-center rounded-full bg-void text-green"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="size-6"
              >
                <path
                  d="M5 12l4 4L19 6"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>

            <p className="eyebrow mt-5">
              Message sent
            </p>

            <p className="mt-3 font-display text-2xl font-extrabold leading-tight md:text-3xl">
              Thanks — your message is with the team.
            </p>

            <p className="mt-3 text-base leading-relaxed md:text-lg">
              We&apos;ll get back to you as soon as possible.
            </p>

            <button
              type="button"
              onClick={() => {
                startedAt.current = Date.now();
                setStatus({ kind: "idle" });
              }}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-void px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-white transition-transform hover:scale-[1.03] active:scale-[0.98]"
            >
              Write another message
            </button>

          </motion.div>
        ) : (

          /* ========================================
             CONTACT FORM
          ======================================== */

          <motion.form
            key="form"
            ref={formRef}
            noValidate
            onSubmit={onSubmit}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative mt-7 grid gap-x-5 gap-y-6 md:grid-cols-2"
            aria-describedby={id("req")}
          >

            <p
              id={id("req")}
              className="font-mono text-xs uppercase tracking-[0.12em] text-void/60 md:col-span-2"
            >
              All fields are required.
            </p>

            {/* Spam protection — honeypot */}

            <div
              aria-hidden="true"
              className="absolute -left-[9999px] h-px w-px overflow-hidden"
            >
              <label htmlFor={id("website")}>
                Leave this field empty
              </label>

              <input
                id={id("website")}
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            {/* Full name */}

            <Field
              label="Your name"
              htmlFor={id("name")}
              error={errors.name}
              errId={id("name-err")}
            >
              <input
                id={id("name")}
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Enter your name"
                required
                maxLength={LIMITS.name}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={
                  errors.name ? id("name-err") : undefined
                }
                onBlur={() => onBlurField("name")}
                className={fieldBase}
              />
            </Field>

            {/* Email address */}

            <Field
              label="Email"
              htmlFor={id("email")}
              error={errors.email}
              errId={id("email-err")}
            >
              <input
                id={id("email")}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
                maxLength={LIMITS.email}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? id("email-err") : undefined
                }
                onBlur={() => onBlurField("email")}
                className={fieldBase}
              />
            </Field>

            {/* NEW — Phone number */}

            <Field
              label="Phone number"
              htmlFor={id("phone")}
              error={errors.phone}
              errId={id("phone-err")}
            >
              <input
                id={id("phone")}
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+91 98765 43210"
                required
                maxLength={PHONE_LIMIT}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={[
                  id("phone-hint"),
                  errors.phone ? id("phone-err") : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onBlur={() => onBlurField("phone")}
                className={fieldBase}
              />

              <p
                id={id("phone-hint")}
                className="mt-1.5 text-xs text-void/60"
              >
                Include the country code for non-Indian numbers.
              </p>
            </Field>

            {/* Role selection */}

            <Field
              label="I am writing as"
              htmlFor={id("role")}
              error={errors.role}
              errId={id("role-err")}
            >
              <div className="relative">

                <select
                  id={id("role")}
                  name="role"
                  required
                  defaultValue=""
                  aria-invalid={Boolean(errors.role)}
                  aria-describedby={
                    errors.role ? id("role-err") : undefined
                  }
                  onBlur={() => onBlurField("role")}
                  onChange={() => onBlurField("role")}
                  className={cn(
                    fieldBase,
                    "cursor-pointer appearance-none pr-10"
                  )}
                >
                  <option value="" disabled>
                    Choose one…
                  </option>

                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>

                <svg
                  aria-hidden="true"
                  viewBox="0 0 12 8"
                  className="pointer-events-none absolute right-4 top-1/2 size-3 -translate-y-1/2 text-void/70"
                >
                  <path
                    d="M1 1l5 5 5-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

              </div>
            </Field>

            {/* Message */}

            <Field
              label="Message"
              htmlFor={id("message")}
              error={errors.message}
              errId={id("message-err")}
              className="md:col-span-2"
            >
              <textarea
                id={id("message")}
                name="message"
                placeholder="How can we help?"
                required
                rows={5}
                maxLength={LIMITS.message}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={[
                  errors.message ? id("message-err") : "",
                  id("message-count"),
                ]
                  .filter(Boolean)
                  .join(" ")}
                onBlur={() => onBlurField("message")}
                onChange={(e) =>
                  setMsgLen(e.target.value.length)
                }
                className={cn(
                  fieldBase,
                  "min-h-32 resize-y leading-relaxed"
                )}
              />

              <span
                id={id("message-count")}
                className="mt-1.5 block text-right font-mono text-[0.65rem] text-void/60"
              >
                {msgLen} / {LIMITS.message}
              </span>

            </Field>

            {/* Cylindrical submit button */}

            <div className="md:col-span-2">

              <button
                type="submit"
                disabled={busy}
                aria-busy={busy}
                className="group relative inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-void px-8 py-4 font-mono text-sm font-semibold uppercase tracking-[0.14em] text-white transition-transform duration-300 hover:scale-[1.01] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-void disabled:cursor-wait disabled:opacity-80 disabled:hover:scale-100"
              >

                {busy ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="size-4 animate-spin rounded-full border-2 border-green border-t-transparent"
                    />

                    Sending…
                  </>
                ) : (
                  <>
                    {contact.form.submit}

                    <span
                      aria-hidden="true"
                      className="text-green transition-transform duration-300 group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </>
                )}

              </button>

            </div>

            {/* Submission error */}

            <div
              aria-live="assertive"
              className="empty:hidden md:col-span-2"
            >
              {status.kind === "error" ? (
                <div
                  role="alert"
                  className="rounded-xl border border-[#b3261e]/30 bg-[#fdecea] p-4 text-[#5c1410]"
                >
                  <p className="text-sm font-medium leading-relaxed">
                    {status.message}
                  </p>
                </div>
              ) : null}
            </div>

          </motion.form>
        )}

      </AnimatePresence>

    </div>
  );
}

/* ========================================
   REUSABLE FORM FIELD
======================================== */

function Field({
  label,
  htmlFor,
  error,
  errId,
  className,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  errId: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("relative min-w-0", className)}>

      <label
        htmlFor={htmlFor}
        className="mb-2 block font-mono text-xs font-semibold uppercase tracking-[0.12em] text-void/75"
      >
        {label}{" "}

        <span
          aria-hidden="true"
          className="text-green-ink"
        >
          *
        </span>
      </label>

      {children}

      {error ? (
        <p
          id={errId}
          className="mt-2 flex items-start gap-2 text-sm font-medium text-[#b3261e]"
        >
          <span aria-hidden="true">✕</span>

          {error}
        </p>
      ) : null}

    </div>
  );
}