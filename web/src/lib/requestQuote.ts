"use server";

import { nl } from "@/lib/navigation";
import {
  honeypotName,
  fillTimeName,
  isGibberish,
  minFillTime,
  QuoteState,
  QuoteValues,
  readQuoteValues,
  validateQuote,
} from "@/lib/quoteForm";
import { redirect } from "next/navigation";
import FormDataNode from "form-data";
import Mailgun from "mailgun.js";
import { defaultLocale, locales } from "./locale";

// Used until MAILGUN_DOMAIN is set. See "Contact form" in the README.
const sandboxDomain = "sandboxcbfea99dc8204e3e9510b31627f9259f.mailgun.org";

const reportBot = async (reason: string) => {
  try {
    await fetch("https://stats.thegreenvintage.com/api/event", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: "Bot Detected",
        url: "https://www.thegreenvintage.com",
        domain: "thegreenvintage.com",
        reason,
      }),
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    console.error("Contact form: bot event not recorded");
  }
};

function findBotReason(formData: FormData, values: QuoteValues) {
  if (formData.get(honeypotName)) return "honeypot";

  const fillTime = Number(formData.get(fillTimeName));

  if (!fillTime) return "no_interaction";
  if (fillTime < minFillTime) return "too_fast";
  if (isGibberish(values)) return "gibberish";

  return null;
}

// Never log what the visitor typed: it is personal data.
export async function requestQuote(formData: FormData): Promise<QuoteState> {
  const locale =
    locales.find((item) => item === formData.get("locale")) ?? defaultLocale;
  const values = readQuoteValues(formData);

  const botReason = findBotReason(formData, values);

  if (botReason) {
    console.log(`Contact form: bot detected (${botReason})`);

    await reportBot(botReason);

    // Not a silent redirect, in case a person ever ends up here
    return { status: "failed", values, errors: {} };
  }

  const errors = validateQuote(values);

  if (Object.keys(errors).length > 0) {
    return { status: "invalid", values, errors };
  }

  try {
    await sendMail(values);
  } catch (error) {
    // Only the status: Mailgun's details can quote the visitor's address
    const { status, name } = error as { status?: number; name?: string };

    console.error(
      `Contact form: email not sent (status ${status ?? "none"}, ${name ?? "unknown error"})`,
    );

    return { status: "failed", values, errors: {} };
  }

  console.log("Contact form: email sent");

  redirect(nl(locale)("contact_sent"));
}

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function sendMail(values: QuoteValues) {
  const domain = process.env.MAILGUN_DOMAIN || sandboxDomain;

  const mailgun = new Mailgun(FormDataNode);
  const mg = mailgun.client({
    username: "api",
    timeout: 10000,
    key: process.env.MAILGUN_API_KEY || "empty-api-key",
    url: process.env.MAILGUN_API_URL || "https://api.mailgun.net",
  });

  const rows = [
    ["Nom", values.name],
    ["Email", values.email],
    ["Telèfon", values.phone || "-"],
    ["Títol", values.subject || "-"],
  ];

  const text = [
    ...rows.map(([label, value]) => `${label}: ${value}`),
    "Missatge:",
    values.message,
    "",
    "Enviat des de: https://www.thegreenvintage.com",
  ].join("\n");

  const html = [
    ...rows.map(([label, value]) => `<p>${label}: ${escapeHtml(value)}</p>`),
    "<p>Missatge:</p>",
    `<p>${escapeHtml(values.message).replace(/\r?\n/g, "<br>")}</p>`,
    '<p>Enviat des de: <a href="https://www.thegreenvintage.com">The Green Vintage Events</a></p>',
  ].join("\n");

  // "??" so that an empty CONTACT_BCC means no copy
  const bcc = process.env.CONTACT_BCC ?? "fcsonline@gmail.com";

  return mg.messages.create(domain, {
    from: `The Green Vintage <web@${domain}>`,
    "h:Reply-To": values.email,
    to: process.env.CONTACT_TO || "info@thegreenvintage.com",
    ...(bcc ? { bcc } : {}),
    subject: values.subject || `Missatge de ${values.name}`,
    text,
    html,
  });
}
