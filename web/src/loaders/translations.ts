import {
  GetPostTranslationsDocument,
  GetPostTranslationsQuery,
  GetProjectTranslationsDocument,
  GetProjectTranslationsQuery,
  GetTeamBuildingTranslationsDocument,
  GetTeamBuildingTranslationsQuery,
} from "@/generated/graphql";
import { getClient } from "@/lib/apollo";
import { Locale, locales } from "@/lib/locale";
import { nl, np } from "@/lib/navigation";
import type { DocumentNode } from "graphql";

export type Translations = Partial<Record<Locale, string>>;

type Entry = { slug: string };
type EntriesByLocale<T> = Record<Locale, Array<T | null>>;

// All the languages of an entry share the same Strapi documentId.
async function load<T extends Entry>(
  query: DocumentNode,
  variables: Record<string, string>,
  toPath: (locale: Locale, entry: T) => string,
): Promise<Translations> {
  try {
    const { data } = await getClient().query<EntriesByLocale<T>>({
      query,
      variables,
    });

    return locales.reduce<Translations>((memo, locale) => {
      const entry = data[locale][0];

      return entry ? { ...memo, [locale]: toPath(locale, entry) } : memo;
    }, {});
  } catch (error) {
    // The page is still useful without the links to its translations.
    console.error("Unable to load translations", error);

    return {};
  }
}

type PostEntry = NonNullable<GetPostTranslationsQuery["en"][number]>;
type ProjectEntry = NonNullable<GetProjectTranslationsQuery["en"][number]>;
type TeamBuildingEntry = NonNullable<
  GetTeamBuildingTranslationsQuery["en"][number]
>;

export const postTranslations = (documentId: string) =>
  load<PostEntry>(
    GetPostTranslationsDocument,
    { documentId, lteDate: new Date().toISOString().substring(0, 10) },
    (locale, { slug, date, publishedAt }) =>
      np(locale)(date || publishedAt, slug),
  );

export const projectTranslations = (documentId: string) =>
  load<ProjectEntry>(
    GetProjectTranslationsDocument,
    { documentId },
    (locale, { slug }) => nl(locale)("projects", slug),
  );

export const teamBuildingTranslations = (documentId: string) =>
  load<TeamBuildingEntry>(
    GetTeamBuildingTranslationsDocument,
    { documentId },
    (locale, { slug }) => nl(locale)("team_building", slug),
  );
