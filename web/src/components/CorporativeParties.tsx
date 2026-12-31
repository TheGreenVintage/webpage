import PageTitle from "./Common/PageTitle";
import { Locale, tl } from "@/lib/locale";
import { ContentType } from "@/loaders/corporativeParties";

import DynamicComponentPage from "./DynamicContentPage";
import { nl } from "@/lib/navigation";
import JsonLD from "./JsonLD";
import serviceJsonLD from "@/lib/serviceJsonLD";

type Props = {
  locale: Locale;
  title?: string | null;
  content: ContentType[];
  metaDescription: string | null;
};

export default function CorporativeParties({
  locale,
  title: overWritenTitle,
  content,
  metaDescription,
}: Props) {
  const t = tl(locale);
  const n = nl(locale);
  const type = "corporative-parties";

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
