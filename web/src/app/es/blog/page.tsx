import { compact } from "lodash";
import Blog from "@/components/Blog";
import { generateMetadataByLocale } from "@/lib/generateMetadata";
import { es as locale, tl } from "@/lib/locale";
import { nl } from "@/lib/navigation";
import { loader as postsLoader } from "@/loaders/posts";
import { parsePage } from "@/lib/pagination";
import { notFound } from "next/navigation";

type Props = {
  searchParams: Promise<{
    page?: string | string[];
  }>;
};

export async function generateMetadata(props: Props) {
  const searchParams = await props.searchParams;
  const pageParam = parsePage(searchParams.page);

  if (!pageParam) notFound();

  const t = tl(locale);
  const n = nl(locale);

  const tail = pageParam > 1 ? `${n("blog")}?page=${pageParam}` : undefined;
  const pageLabel = pageParam > 1 ? `${t("blog.page")} ${pageParam}` : null;

  return generateMetadataByLocale({
    locale,
    section: "blog",
    tail,
    subtitle: compact([t("sections.blog"), pageLabel]).join(" - "),
    metaDescription: compact([t("blog.description"), pageLabel]).join(" - "),
  });
}

export default async function Page(props: Props) {
  const searchParams = await props.searchParams;
  const pageParam = parsePage(searchParams.page);

  if (!pageParam) notFound();

  const { posts, page, pageCount } = await postsLoader(locale, pageParam);

  if (pageParam > 1 && pageParam > pageCount) notFound();

  return (
    <Blog locale={locale} posts={posts} page={page} pageCount={pageCount} />
  );
}
