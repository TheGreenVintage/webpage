// Shared by the browser and the server, so both apply the same rules.

export const quoteFields = [
  "name",
  "email",
  "phone",
  "subject",
  "message",
] as const;

export type QuoteField = (typeof quoteFields)[number];

export type QuoteValues = Record<QuoteField, string>;

// Each error is a key under "contact.form.errors" in the translations
export type QuoteError =
  | "name_required"
  | "email_required"
  | "email_invalid"
  | "phone_invalid"
  | "message_required"
  | "too_long";

export type QuoteErrors = Partial<Record<QuoteField, QuoteError>>;

export type QuoteState = {
  status: "idle" | "invalid" | "failed";
  values: QuoteValues;
  errors: QuoteErrors;
};

// The visible message is sent as "ignore", and "message" is the honeypot that
// only bots fill in.
export const inputNames: Record<QuoteField, string> = {
  name: "name",
  email: "email",
  phone: "phone",
  subject: "subject",
  message: "ignore",
};

export const honeypotName = "message";

// Milliseconds since the visitor first tapped, typed or pasted in a field.
// Empty if that never happened: autofill and paste still need it, because the
// message is never autofilled, but scripts often set the values directly.
export const fillTimeName = "fill_time";

export const minFillTime = 2000;

const maxLengths: Record<QuoteField, number> = {
  name: 100,
  email: 254,
  phone: 50,
  subject: 200,
  message: 5000,
};

const emailPattern =
  /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:".]+$/;

export const initialQuoteState: QuoteState = {
  status: "idle",
  values: { name: "", email: "", phone: "", subject: "", message: "" },
  errors: {},
};

export function readQuoteValues(formData: FormData): QuoteValues {
  const read = (field: QuoteField) => {
    const value = formData.get(inputNames[field]);

    return typeof value === "string" ? value.trim() : "";
  };

  // Only the message can have more than one line
  const readLine = (field: QuoteField) => read(field).replace(/\s+/g, " ");

  return {
    name: readLine("name"),
    email: readLine("email"),
    phone: readLine("phone"),
    subject: readLine("subject"),
    message: read("message"),
  };
}

// One long word that keeps switching case, like "XUfATKwHbPyYTnBEvVr"
function looksRandom(text: string) {
  return (
    /^[A-Za-z]{10,}$/.test(text) &&
    (text.match(/[a-z][A-Z]/g) ?? []).length >= 3
  );
}

// Needs the message and another field, so one odd name or code is not enough
export function isGibberish({ name, subject, message }: QuoteValues) {
  return looksRandom(message) && (looksRandom(name) || looksRandom(subject));
}

export function validateQuote(values: QuoteValues): QuoteErrors {
  const errors: QuoteErrors = {};

  if (!values.name) errors.name = "name_required";

  if (!values.email) errors.email = "email_required";
  else if (!emailPattern.test(values.email)) errors.email = "email_invalid";

  if (values.phone && values.phone.replace(/\D/g, "").length < 6) {
    errors.phone = "phone_invalid";
  }

  if (!values.message) errors.message = "message_required";

  for (const field of quoteFields) {
    if (values[field].length > maxLengths[field]) errors[field] = "too_long";
  }

  return errors;
}
