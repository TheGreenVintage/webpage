import type { Metadata } from "next";
import ContactSent from "@/components/ContactSent";
import { en as locale } from "@/lib/locale";

export const metadata: Metadata = {
  robots: { index: false },
  alternates: {},
};

export default async function Page() {
  return <ContactSent locale={locale} />;
}
