import React from "react";
import { loader } from "@/loaders/receptiveTrips";
import ServicePage from "@/components/ServicePage";
import { generateMetadataByLocale } from "@/lib/generateMetadata";
import { tl, ca as locale } from "@/lib/locale";

export const dynamic = "force-static";

export async function generateMetadata() {
  const { page } = await loader(locale);

  const t = tl(locale);

  const metaTitle = page.meta_title;
  const metaDescription = page.meta_description;

  return generateMetadataByLocale({
    locale,
    section: "receptive-trips",
    subtitle: t("sections.subservices.receptive-trips"),
    metaTitle,
    metaDescription,
  });
}

export default async function Page() {
  const { page } = await loader(locale);

  return (
    <ServicePage
      locale={locale}
      type="receptive-trips"
      title={page.title}
      content={page.content}
      metaDescription={page.meta_description ?? null}
    />
  );
}
