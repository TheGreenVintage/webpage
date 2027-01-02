"use client";

import { Locale, tl } from "@/lib/locale";
import {
  fillTimeName,
  honeypotName,
  initialQuoteState,
  inputNames,
  QuoteField,
  quoteFields,
  QuoteState,
  readQuoteValues,
  validateQuote,
} from "@/lib/quoteForm";
import { requestQuote } from "@/lib/requestQuote";
import { unstable_rethrow } from "next/navigation";
import { SyntheticEvent, useActionState, useEffect, useRef } from "react";

type Props = {
  locale: Locale;
};

const inputProps = {
  name: { type: "text", autoComplete: "name", required: true },
  email: { type: "email", autoComplete: "email", required: true },
  phone: { type: "tel", autoComplete: "tel", required: false },
  subject: { type: "text", autoComplete: "off", required: false },
  message: { autoComplete: "off", required: true },
} as const;

async function submitQuote(
  _previous: QuoteState,
  formData: FormData,
): Promise<QuoteState> {
  const values = readQuoteValues(formData);
  const errors = validateQuote(values);

  if (Object.keys(errors).length > 0) {
    return { status: "invalid", values, errors };
  }

  try {
    return await requestQuote(formData);
  } catch (error) {
    // Next.js redirects by throwing
    unstable_rethrow(error);

    // No connection, or the page is older than the deployed server
    return { status: "failed", values, errors: {} };
  }
}

export default function ContactForm({ locale }: Props) {
  const [state, formAction, sending] = useActionState(
    submitQuote,
    initialQuoteState,
  );
  const form = useRef<HTMLFormElement>(null);
  const fillStart = useRef<number | null>(null);
  const t = tl(locale);

  // isTrusted is false for events made by a script
  const markFilling = (event: SyntheticEvent) => {
    if (event.nativeEvent.isTrusted) fillStart.current ??= performance.now();
  };

  const submit = (formData: FormData) => {
    if (fillStart.current !== null) {
      const fillTime = Math.ceil(performance.now() - fillStart.current);

      formData.set(fillTimeName, String(fillTime));
    }

    formAction(formData);
  };

  useEffect(() => {
    if (state.status !== "invalid") return;

    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  const renderField = (field: QuoteField) => {
    const id = `contact-${field}`;
    const error = state.errors[field];
    const { required, ...rest } = inputProps[field];
    const props = {
      ...rest,
      id,
      name: inputNames[field],
      defaultValue: state.values[field],
      onClick: markFilling,
      onKeyDown: markFilling,
      onKeyUp: markFilling,
      onPaste: markFilling,
      "aria-required": required,
      "aria-invalid": Boolean(error),
      "aria-describedby": error ? `${id}-error` : undefined,
    };

    return (
      <div className="bd-contact-field mb-20" key={field}>
        <label htmlFor={id}>
          {t(`contact.form.${field}`)}
          {!required && <span> ({t("contact.form.optional")})</span>}
        </label>
        {field === "message" ? <textarea {...props} /> : <input {...props} />}
        {error && (
          <p className="bd-contact-field-error" id={`${id}-error`}>
            {t(`contact.form.errors.${error}`)}
          </p>
        )}
      </div>
    );
  };

  return (
    // noValidate: the browser would show its messages in its own language
    <form ref={form} action={submit} noValidate>
      <input type="hidden" name="locale" value={locale} />
      {quoteFields.map(renderField)}
      <div className="bd-contact-field nhighlight" aria-hidden="true">
        <textarea
          name={honeypotName}
          placeholder={t("contact.form.message")}
          tabIndex={-1}
          autoComplete="off"
        ></textarea>
      </div>
      <div role="alert">
        {state.status === "invalid" && (
          <p className="bd-contact-form-error">
            {t("contact.form.errors.invalid")}
          </p>
        )}
        {state.status === "failed" && (
          <p className="bd-contact-form-error">
            {t("contact.form.errors.failed")}{" "}
            <a href={`mailto:${t("us.email")}`}>{t("us.email")}</a>.
          </p>
        )}
      </div>
      <div className="bd-contact-field">
        <button
          type="submit"
          className="theme-btn theme-btn w-full"
          disabled={sending}
        >
          {sending ? t("contact.form.sending") : t("contact.form.submit")}
        </button>
      </div>
    </form>
  );
}
