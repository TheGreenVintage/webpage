import PageTitle from "./Common/PageTitle";
import { Locale, tl } from "@/lib/locale";
import { ContentType as BusinessEventsContent } from "@/loaders/businessEvents";
import { ContentType as CorporativePartiesContent } from "@/loaders/corporativeParties";
import { ContentType as ReceptiveTripsContent } from "@/loaders/receptiveTrips";

import DynamicComponentPage from "./DynamicContentPage";
import { nl } from "@/lib/navigation";
import JsonLD from "./JsonLD";
import serviceJsonLD from "@/lib/serviceJsonLD";

type Props = {
  locale: Locale;
  type: "business-events" | "corporative-parties" | "receptive-trips";
  title?: string | null;
  content:
    | BusinessEventsContent[]
    | CorporativePartiesContent[]
    | ReceptiveTripsContent[];
  metaDescription: string | null;
};

export default function ServicePage({
  locale,
  type,
  title: overWritenTitle,
  content,
  metaDescription,
}: Props) {
  const t = tl(locale);
  const n = nl(locale);

  const title = overWritenTitle ?? t(`sections.subservices.${type}`);

  const jd = serviceJsonLD({
    name: t(`sections.subservices.${type}`),
    description: metaDescription,
    path: n(type),
  });

  return (
    <main>
      <PageTitle
        locale={locale}
        title={title ?? t(`sections.subservices.${type}`)}
        breadcrumbs={[
          {
            title: t("sections.services"),
            href: n("services"),
          },
          {
            title: t(`sections.subservices.${type}`),
            href: n(type),
          },
        ]}
      />
      <DynamicComponentPage locale={locale} content={content} />
      <JsonLD jd={jd} />
    </main>
  );
}
