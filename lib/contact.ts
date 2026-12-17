import { contact } from "./content";

/** Shared contact-form contract and validation. */

export const ROLES = contact.form.roles;

export type Role = (typeof ROLES)[number];

export type ContactPayload = {
  name: string;
  email: string;
  phone: string;
  role: string;
  message: string;
  website?: string;
  startedAt?: number;
};

export type FieldErrors = Partial<
  Record<
    "name" | "email" | "phone" | "role" | "message",
    string
  >
>;

export const LIMITS = {
  name: 100,
  email: 254,
  phone: 30,
  message: 5000,
  messageMin: 10,
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* ========================================
   PHONE VALIDATION
======================================== */

export function validatePhone(
  value: string
): string | undefined {
  const phone = value.trim();

  if (!phone) {
    return "Please enter your phone number.";
  }

  if (
    phone.length > LIMITS.phone ||
    !/^\+?[\d\s()-]+$/.test(phone)
  ) {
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

/* ========================================
   PHONE NORMALIZATION
======================================== */

export function normalizePhone(value: string): string {
  const phone = value.trim();
  const digits = phone.replace(/\D/g, "");

  return phone.startsWith("+")
    ? `+${digits}`
    : `+91${digits}`;
}

/* ========================================
   CONTACT FORM VALIDATION
======================================== */

export function validateContact(
  p: Partial<ContactPayload>
): FieldErrors {
  const e: FieldErrors = {};

  const name = (p.name ?? "").trim();
  const email = (p.email ?? "").trim();
  const phone = typeof p.phone === "string" ? p.phone : "";
  const role = (p.role ?? "").trim();
  const message = (p.message ?? "").trim();

  // Name

  if (!name) {
    e.name = "Please tell us your name.";
  } else if (name.length > LIMITS.name) {
    e.name =
      `Please keep your name under ${LIMITS.name} characters.`;
  }

  // Email

  if (!email) {
    e.email = "Please add your email so we can reply.";
  } else if (
    email.length > LIMITS.email ||
    !EMAIL_RE.test(email)
  ) {
    e.email =
      "That email doesn't look right. Check it and try again.";
  }

  // Phone

  const phoneError = validatePhone(phone);

  if (phoneError) {
    e.phone = phoneError;
  }

  // Role

  if (!role) {
    e.role = "Please choose what you're writing as.";
  } else if (!(ROLES as readonly string[]).includes(role)) {
    e.role = "Please choose one of the options.";
  }

  // Message

  if (!message) {
    e.message = "Please write a message.";
  } else if (message.length < LIMITS.messageMin) {
    e.message =
      `A little more detail, please (at least ${LIMITS.messageMin} characters).`;
  } else if (message.length > LIMITS.message) {
    e.message =
      `Please keep your message under ${LIMITS.message} characters.`;
  }

  return e;
}